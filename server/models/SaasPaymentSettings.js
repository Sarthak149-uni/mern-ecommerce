const mongoose = require("mongoose");
const SaasPaymentSettingsSchema = new mongoose.Schema({
  _id: { type: String, default: "primary" },
  qrImageUrl: { type: String, trim: true, default: "" },
  prices: {
    starter: { type: Number, min: 0, default: 0 },
    growth: { type: Number, min: 0, default: 0 },
    pro: { type: Number, min: 0, default: 0 },
  },
  currency: { type: String, enum: ["INR"], default: "INR" },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
}, { timestamps: true, _id: false });
module.exports = mongoose.model("SaasPaymentSettings", SaasPaymentSettingsSchema);
