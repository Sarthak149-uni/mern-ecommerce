const mongoose = require("mongoose");

const StoreProductSchema = new mongoose.Schema({
  storeId: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true, index: true },
  ownerUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, trim: true, maxlength: 3000, default: "" },
  category: { type: String, required: true, trim: true, maxlength: 80 },
  brand: { type: String, trim: true, maxlength: 80, default: "" },
  image: { type: String, trim: true, maxlength: 2048, default: "" },
  price: { type: Number, required: true, min: 0 },
  merchantName: { type: String, required: true, trim: true, maxlength: 80 },
  affiliateUrl: { type: String, required: true, trim: true, maxlength: 2048 },
  affiliateNetwork: { type: String, trim: true, maxlength: 80, default: "" },
  clicks: { type: Number, min: 0, default: 0 },
  status: { type: String, enum: ["active", "draft", "archived"], default: "active", index: true },
}, { timestamps: true });

StoreProductSchema.index({ storeId: 1, status: 1, createdAt: -1 });
StoreProductSchema.index({ storeId: 1, title: "text", description: "text", category: "text", brand: "text" });

module.exports = mongoose.model("StoreProduct", StoreProductSchema);
