const mongoose = require("mongoose");

const StoreClickSchema = new mongoose.Schema({
  storeId: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true, index: true },
  ownerUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  productId: { type: mongoose.Schema.Types.ObjectId, required: true },
  productTitle: { type: String, trim: true, maxlength: 160, default: "" },
  merchantName: { type: String, trim: true, maxlength: 80, default: "Unknown" },
  sourceType: { type: String, enum: ["owner", "platform"], required: true },
  clickedAt: { type: Date, default: Date.now, index: true },
}, { timestamps: true });

StoreClickSchema.index({ storeId: 1, clickedAt: -1 });
StoreClickSchema.index({ storeId: 1, merchantName: 1, clickedAt: -1 });

module.exports = mongoose.model("StoreClick", StoreClickSchema);
