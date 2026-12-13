const mongoose = require("mongoose");

const ProductSchema = new mongoose.Schema({
  image: { type: String, trim: true },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, trim: true, maxlength: 5000 },
  category: { type: String, required: true, trim: true },
  brand: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  salePrice: { type: Number, min: 0, default: 0 },
  totalStock: { type: Number, required: true, min: 0, default: 0 },
  averageReview: { type: Number, min: 0, max: 5, default: 0 },
  listingType: { type: String, enum: ["inventory", "affiliate"], default: "inventory", index: true },
  merchantName: { type: String, trim: true, maxlength: 80, default: "" },
  affiliateUrl: { type: String, trim: true, maxlength: 2048, default: "" },
  affiliateNetwork: { type: String, trim: true, maxlength: 80, default: "" },
  affiliateClicks: { type: Number, min: 0, default: 0 },
  sourceProvider: { type: String, trim: true, default: "", index: true },
  sourceProductId: { type: String, trim: true, default: "" },
  sourceCategory: { type: String, trim: true, default: "" },
  sourceInStock: { type: Boolean, default: true },
  sourceLastSyncedAt: { type: Date, default: null },
}, { timestamps: true });

ProductSchema.index({ sourceProvider: 1, sourceProductId: 1 }, { unique: true, partialFilterExpression: { sourceProvider: "flipkart", sourceProductId: { $type: "string", $gt: "" } } });

ProductSchema.index({ title: "text", description: "text", brand: "text", category: "text" });

module.exports = mongoose.model("Product", ProductSchema);
