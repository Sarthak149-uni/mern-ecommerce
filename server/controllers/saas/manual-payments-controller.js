const mongoose = require("mongoose");
const Store = require("../../models/Store");
const Subscription = require("../../models/Subscription");
const SaasPaymentRequest = require("../../models/SaasPaymentRequest");
const SaasPaymentSettings = require("../../models/SaasPaymentSettings");
const { getPlan } = require("../../services/saas/plan-entitlements");
const { getRenewalPeriod } = require("../../services/saas/subscription-lifecycle");

const paidPlans = ["starter", "growth", "pro"];
const safeSettings = (settings) => ({
  qrImageUrl: settings?.qrImageUrl || "",
  currency: "INR",
  prices: Object.fromEntries(paidPlans.map((code) => [code, Number(settings?.prices?.[code] || 0)])),
});

const getPaymentOptions = async (_req, res) => {
  try {
    const settings = await SaasPaymentSettings.findById("primary").lean();
    return res.status(200).json({ success: true, data: safeSettings(settings) });
  } catch (error) {
    console.error("Payment options error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to load payment options." });
  }
};

const submitPaymentRequest = async (req, res) => {
  const { storeId, planCode, transactionReference, paymentProofUrl } = req.body || {};
  if (!mongoose.Types.ObjectId.isValid(storeId)) return res.status(400).json({ success: false, message: "Choose a valid store." });
  if (!paidPlans.includes(planCode)) return res.status(400).json({ success: false, message: "Choose a paid plan." });
  if (typeof transactionReference !== "string" || transactionReference.trim().length < 6 || transactionReference.trim().length > 120) {
    return res.status(400).json({ success: false, message: "Enter a valid UPI transaction reference." });
  }
  try {
    if (new URL(paymentProofUrl).protocol !== "https:") throw new Error("invalid");
  } catch {
    return res.status(400).json({ success: false, message: "Upload payment proof and provide its secure HTTPS URL." });
  }
  try {
    const [store, settings] = await Promise.all([
      Store.findOne({ _id: storeId, ownerUserId: req.user.id }),
      SaasPaymentSettings.findById("primary").lean(),
    ]);
    if (!store) return res.status(404).json({ success: false, message: "Store not found." });
    const amount = Number(settings?.prices?.[planCode] || 0);
    if (!Number.isFinite(amount) || amount <= 0) return res.status(409).json({ success: false, message: "This plan is not available for purchase yet. Please contact the administrator." });
    const pending = await SaasPaymentRequest.findOne({ storeId, status: "pending" });
    if (pending) return res.status(409).json({ success: false, message: "A payment request for this store is already awaiting admin review." });
    const request = await SaasPaymentRequest.create({
      storeId, ownerUserId: req.user.id, planCode, amount,
      transactionReference: transactionReference.trim(), paymentProofUrl: paymentProofUrl.trim(),
    });
    return res.status(201).json({ success: true, message: "Payment submitted. Your plan activates only after administrator verification.", data: request });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: "This transaction reference has already been submitted." });
    console.error("Submit payment request error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to submit payment request." });
  }
};

const getMyPaymentRequests = async (req, res) => {
  try {
    const requests = await SaasPaymentRequest.find({ ownerUserId: req.user.id }).sort({ createdAt: -1 }).limit(50).lean();
    return res.status(200).json({ success: true, data: requests });
  } catch (error) {
    console.error("My payment requests error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to load payment history." });
  }
};

const adminGetPaymentRequests = async (req, res) => {
  try {
    const filter = ["pending", "approved", "rejected"].includes(req.query.status) ? { status: req.query.status } : {};
    const requests = await SaasPaymentRequest.find(filter).populate("ownerUserId", "userName email")
      .populate("storeId", "name slug").sort({ createdAt: -1 }).limit(200).lean();
    return res.status(200).json({ success: true, data: requests });
  } catch (error) {
    console.error("Admin payment requests error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to load payment requests." });
  }
};

const adminUpdatePaymentSettings = async (req, res) => {
  const { qrImageUrl, prices } = req.body || {};
  if (typeof qrImageUrl !== "string" || (qrImageUrl && !/^https:\/\//i.test(qrImageUrl))) {
    return res.status(400).json({ success: false, message: "QR image must be a secure HTTPS URL." });
  }
  const normalizedPrices = {};
  for (const code of paidPlans) {
    const value = Number(prices?.[code]);
    if (!Number.isFinite(value) || value < 0 || value > 10000000) return res.status(400).json({ success: false, message: "Enter valid non-negative INR prices for all paid plans." });
    normalizedPrices[code] = value;
  }
  try {
    const settings = await SaasPaymentSettings.findByIdAndUpdate("primary", {
      $set: { qrImageUrl: qrImageUrl.trim(), prices: normalizedPrices, updatedBy: req.user.id, currency: "INR" },
      $setOnInsert: { _id: "primary" },
    }, { new: true, upsert: true, runValidators: true });
    return res.status(200).json({ success: true, data: safeSettings(settings) });
  } catch (error) {
    console.error("Update payment settings error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to save payment settings." });
  }
};

const adminReviewPaymentRequest = async (req, res) => {
  const { action, adminNote = "" } = req.body || {};
  if (!["approve", "reject"].includes(action)) return res.status(400).json({ success: false, message: "Choose approve or reject." });
  if (typeof adminNote !== "string" || adminNote.length > 500) return res.status(400).json({ success: false, message: "Admin note must be 500 characters or fewer." });
  if (!mongoose.Types.ObjectId.isValid(req.params.requestId)) return res.status(400).json({ success: false, message: "Invalid payment request." });
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const request = await SaasPaymentRequest.findOne({ _id: req.params.requestId, status: "pending" }).session(session);
      if (!request) { const error = new Error("This payment request has already been reviewed or does not exist."); error.status = 404; throw error; }
      if (action === "approve") {
        const store = await Store.findById(request.storeId).session(session);
        if (!store || String(store.ownerUserId) !== String(request.ownerUserId)) { const error = new Error("The store owner could not be verified."); error.status = 409; throw error; }
        const existingSubscription = await Subscription.findOne({ storeId: request.storeId }).session(session);
        const period = getRenewalPeriod(existingSubscription, new Date());
        await Subscription.findOneAndUpdate({ storeId: request.storeId }, { $set: {
          ownerUserId: request.ownerUserId, planCode: request.planCode, status: "active", billingProvider: "manual",
          ...period, cancelledAt: null, cancellationRequestedAt: null, cancelAtPeriodEnd: false,
          expiredAt: null, trialEndsAt: null,
        } }, { new: true, upsert: true, session, runValidators: true });
        await Store.updateOne({ _id: store._id }, { $set: { status: "active" } }, { session });
      }
      request.status = action === "approve" ? "approved" : "rejected";
      request.adminNote = adminNote.trim();
      request.reviewedBy = req.user.id;
      request.reviewedAt = new Date();
      await request.save({ session });
    });
    return res.status(200).json({ success: true, message: action === "approve" ? "Payment approved. The subscription is active for its new 30-day billing period." : "Payment request rejected." });
  } catch (error) {
    console.error("Review payment request error:", error.message);
    return res.status(error.status || 500).json({ success: false, message: error.status ? error.message : "Unable to review payment request." });
  } finally { await session.endSession(); }
};

module.exports = { getPaymentOptions, submitPaymentRequest, getMyPaymentRequests, adminGetPaymentRequests, adminUpdatePaymentSettings, adminReviewPaymentRequest };
