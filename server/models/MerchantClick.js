const mongoose = require("mongoose");

const MerchantClickSchema = new mongoose.Schema({
  merchantSlug: { type: String, required: true, trim: true, index: true },
  clicks: { type: Number, min: 0, default: 0 },
  lastClickedAt: { type: Date, default: Date.now },
}, { timestamps: true });

MerchantClickSchema.index({ merchantSlug: 1 }, { unique: true });

module.exports = mongoose.model("MerchantClick", MerchantClickSchema);
