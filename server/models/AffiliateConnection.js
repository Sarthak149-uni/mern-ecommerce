const mongoose = require("mongoose");

const AffiliateConnectionSchema = new mongoose.Schema({
  scope: { type: String, enum: ["platform", "store"], required: true, index: true },
  storeId: { type: mongoose.Schema.Types.ObjectId, ref: "Store", default: null, index: true },
  ownerUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
  network: { type: String, enum: ["flipkart", "amazon-india", "earnkaro", "other"], required: true, index: true },
  displayName: { type: String, trim: true, maxlength: 80, default: "" },
  trackingId: { type: String, trim: true, default: "" },
  encryptedCredentials: { type: String, select: false, default: "" },
  status: { type: String, enum: ["not_configured", "pending", "connected", "disabled", "error"], default: "not_configured", index: true },
  lastValidatedAt: { type: Date, default: null },
  lastSyncAt: { type: Date, default: null },
  lastErrorCode: { type: String, trim: true, default: "" },
}, { timestamps: true });

AffiliateConnectionSchema.index(
  { scope: 1, storeId: 1, network: 1 },
  { unique: true, partialFilterExpression: { scope: "store" } }
);
AffiliateConnectionSchema.index(
  { scope: 1, network: 1 },
  { unique: true, partialFilterExpression: { scope: "platform" } }
);

module.exports = mongoose.model("AffiliateConnection", AffiliateConnectionSchema);
