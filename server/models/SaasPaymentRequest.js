const mongoose = require("mongoose");

const SaasPaymentRequestSchema = new mongoose.Schema({
  storeId: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true, index: true },
  ownerUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  planCode: { type: String, enum: ["starter", "growth", "pro"], required: true },
  amount: { type: Number, required: true, min: 1 },
  currency: { type: String, default: "INR", enum: ["INR"] },
  transactionReference: { type: String, required: true, trim: true, maxlength: 120 },
  paymentProofUrl: { type: String, required: true, trim: true, maxlength: 2048 },
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
  adminNote: { type: String, trim: true, maxlength: 500, default: "" },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  reviewedAt: { type: Date, default: null },
}, { timestamps: true });
SaasPaymentRequestSchema.index({ transactionReference: 1 }, { unique: true });
SaasPaymentRequestSchema.index({ status: 1, createdAt: -1 });
module.exports = mongoose.model("SaasPaymentRequest", SaasPaymentRequestSchema);
