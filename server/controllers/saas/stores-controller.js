const Store = require("../../models/Store");
const Subscription = require("../../models/Subscription");
const StoreProduct = require("../../models/StoreProduct");
const { getPlan, getPublicPlans } = require("../../services/saas/plan-entitlements");
const { isPeriodOver } = require("../../services/saas/subscription-lifecycle");
const { imageUploadUtil } = require("../../helpers/cloudinary");

const slugify = (value) => value
  .toLowerCase()
  .trim()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "")
  .slice(0, 60);

const getPlans = (_req, res) => res.status(200).json({ success: true, data: getPublicPlans() });

const getMyStores = async (req, res) => {
  try {
    const stores = await Store.find({ ownerUserId: req.user.id }).sort({ createdAt: -1 }).lean();
    const subscriptions = await Subscription.find({ ownerUserId: req.user.id });
    const now = new Date();
    for (const subscription of subscriptions) {
      if (subscription.status === "active" && isPeriodOver(subscription, now)) {
        subscription.status = "expired";
        subscription.planCode = "free";
        subscription.expiredAt = now;
        subscription.cancelAtPeriodEnd = false;
        await subscription.save();
      }
    }
    const subscriptionByStore = new Map(subscriptions.map((item) => [String(item.storeId), item.toObject()]));
    const accountStoreLimit = subscriptions.reduce((limit, subscription) => {
      if (subscription.status !== "active" || isPeriodOver(subscription, now)) return limit;
      return Math.max(limit, getPlan(subscription.planCode).storeLimit);
    }, 1);
    const data = await Promise.all(stores.map(async (store) => {
      const subscription = subscriptionByStore.get(String(store._id)) || null;
      const plan = getPlan(subscription?.planCode);
      const productCount = await StoreProduct.countDocuments({ storeId: store._id });
      return {
        ...store, subscription, accountStoreLimit, accountStoreCount: stores.length,
        usage: { products: productCount, productLimit: plan.productLimit, remainingProducts: Math.max(0, plan.productLimit - productCount) },
        plan: { code: plan.code, name: plan.name, productLimit: plan.productLimit, storeLimit: plan.storeLimit, features: plan.features },
      };
    }));
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Fetch owner stores error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to load your stores." });
  }
};

const cancelSubscription = async (req, res) => {
  try {
    const store = await Store.findOne({ _id: req.params.storeId, ownerUserId: req.user.id });
    if (!store) return res.status(404).json({ success: false, message: "Store not found." });
    const subscription = await Subscription.findOne({ storeId: store._id, ownerUserId: req.user.id });
    if (!subscription || subscription.planCode === "free" || subscription.status !== "active") {
      return res.status(409).json({ success: false, message: "There is no active paid subscription to cancel." });
    }
    if (!subscription.currentPeriodEnd || new Date(subscription.currentPeriodEnd) <= new Date()) {
      subscription.status = "expired";
      subscription.planCode = "free";
      subscription.expiredAt = new Date();
      subscription.cancelAtPeriodEnd = false;
      await subscription.save();
      return res.status(409).json({ success: false, message: "This subscription has already expired." });
    }
    if (subscription.cancelAtPeriodEnd) {
      return res.status(409).json({ success: false, message: "Cancellation is already scheduled for the end of this billing period." });
    }
    subscription.cancelAtPeriodEnd = true;
    subscription.cancellationRequestedAt = new Date();
    await subscription.save();
    return res.status(200).json({
      success: true,
      message: "Cancellation scheduled. Your paid plan remains active until the current period ends.",
      data: { currentPeriodEnd: subscription.currentPeriodEnd, cancelAtPeriodEnd: true },
    });
  } catch (error) {
    console.error("Cancel subscription error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to schedule subscription cancellation." });
  }
};

const createStore = async (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const description = typeof req.body?.description === "string" ? req.body.description.trim() : "";
  const requestedMode = req.body?.affiliateMode;
  const affiliateMode = ["owner", "platform", "hybrid"].includes(requestedMode) ? requestedMode : "hybrid";

  if (name.length < 3 || name.length > 80) {
    return res.status(400).json({ success: false, message: "Store name must be between 3 and 80 characters." });
  }
  if (description.length > 500) {
    return res.status(400).json({ success: false, message: "Description must be 500 characters or fewer." });
  }

  try {
    const [existingStores, subscriptions] = await Promise.all([
      Store.find({ ownerUserId: req.user.id }).select("_id").lean(),
      Subscription.find({ ownerUserId: req.user.id }),
    ]);
    const now = new Date();
    for (const subscription of subscriptions) {
      if (subscription.status === "active" && isPeriodOver(subscription, now)) {
        subscription.status = "expired";
        subscription.planCode = "free";
        subscription.expiredAt = now;
        subscription.cancelAtPeriodEnd = false;
        await subscription.save();
      }
    }
    const accountStoreLimit = subscriptions.reduce((limit, subscription) => {
      if (subscription.status !== "active" || isPeriodOver(subscription, now)) return limit;
      return Math.max(limit, getPlan(subscription.planCode).storeLimit);
    }, 1);
    if (existingStores.length >= accountStoreLimit) {
      return res.status(403).json({
        success: false,
        code: "PLAN_STORE_LIMIT",
        message: "Your current subscription allows " + accountStoreLimit + " store(s). Upgrade an existing store plan to create more.",
        data: { storeCount: existingStores.length, storeLimit: accountStoreLimit },
      });
    }

    const baseSlug = slugify(name);
    if (!baseSlug) {
      return res.status(400).json({ success: false, message: "Please choose a store name containing letters or numbers." });
    }
    let slug = baseSlug;
    let suffix = 2;
    while (await Store.exists({ slug })) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const store = await Store.create({
      ownerUserId: req.user.id,
      name,
      slug,
      description,
      affiliateMode,
      status: "active",
    });

    try {
      const subscription = await Subscription.create({
        storeId: store._id,
        ownerUserId: req.user.id,
        planCode: "free",
        status: "active",
        billingProvider: "manual",
      });
      return res.status(201).json({ success: true, data: { store, subscription } });
    } catch (subscriptionError) {
      await Store.deleteOne({ _id: store._id, ownerUserId: req.user.id });
      throw subscriptionError;
    }
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "That store URL is already taken. Please try another store name." });
    }
    console.error("Create store error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to create your store right now." });
  }
};


const updateStoreBranding = async (req, res) => {
  try {
    const store = await Store.findOne({ _id: req.params.storeId, ownerUserId: req.user.id, status: "active" });
    if (!store) return res.status(404).json({ success: false, message: "Store not found." });
    const { name, description, primaryColor, accentColor } = req.body || {};
    if (name !== undefined && (typeof name !== "string" || name.trim().length < 3 || name.trim().length > 80)) {
      return res.status(400).json({ success: false, message: "Store name must be between 3 and 80 characters." });
    }
    if (description !== undefined && (typeof description !== "string" || description.trim().length > 500)) {
      return res.status(400).json({ success: false, message: "Description must be 500 characters or fewer." });
    }
    const colorPattern = /^#[0-9a-fA-F]{6}$/;
    if (primaryColor !== undefined && !colorPattern.test(primaryColor)) return res.status(400).json({ success: false, message: "Primary colour must be a six-digit hex colour." });
    if (accentColor !== undefined && !colorPattern.test(accentColor)) return res.status(400).json({ success: false, message: "Accent colour must be a six-digit hex colour." });
    if (name !== undefined) store.name = name.trim();
    if (description !== undefined) store.description = description.trim();
    if (primaryColor !== undefined) store.theme.primaryColor = primaryColor;
    if (accentColor !== undefined) store.theme.accentColor = accentColor;
    await store.save();
    return res.status(200).json({ success: true, message: "Store branding updated.", data: store });
  } catch (error) {
    console.error("Update store branding error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to update store branding." });
  }
};

const uploadStoreLogo = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "Choose a logo image first." });
    const store = await Store.findOne({ _id: req.params.storeId, ownerUserId: req.user.id, status: "active" });
    if (!store) return res.status(404).json({ success: false, message: "Store not found." });
    const dataUri = "data:" + req.file.mimetype + ";base64," + Buffer.from(req.file.buffer).toString("base64");
    const uploaded = await imageUploadUtil(dataUri);
    store.logo = uploaded.secure_url || uploaded.url;
    await store.save();
    return res.status(200).json({ success: true, message: "Store logo uploaded.", data: { logo: store.logo } });
  } catch (error) {
    console.error("Store logo upload error:", error.message);
    return res.status(503).json({ success: false, message: error.message.includes("not configured") ? error.message : "Unable to upload store logo." });
  }
};

module.exports = { getPlans, getMyStores, createStore, cancelSubscription, updateStoreBranding, uploadStoreLogo };
