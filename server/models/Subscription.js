const mongoose = require("mongoose");

const SubscriptionSchema = new mongoose.Schema({
  storeId: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true, unique: true, index: true },
  ownerUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  planCode: { type: String, enum: ["free", "starter", "growth", "pro"], default: "free", index: true },
  status: { type: String, enum: ["trialing", "active", "past_due", "cancelled", "expired", "pending"], default: "trialing", index: true },
  billingProvider: { type: String, enum: ["manual", "razorpay"], default: "manual" },
  providerCustomerId: { type: String, trim: true, default: "" },
  providerSubscriptionId: { type: String, trim: true, default: "" },
  currentPeriodStart: { type: Date, default: null },
  currentPeriodEnd: { type: Date, default: null },
  trialEndsAt: { type: Date, default: null },
  cancelledAt: { type: Date, default: null },
  cancelAtPeriodEnd: { type: Boolean, default: false, index: true },
  cancellationRequestedAt: { type: Date, default: null },
  expiredAt: { type: Date, default: null },
}, { timestamps: true });

module.exports = mongoose.model("Subscription", SubscriptionSchema);
