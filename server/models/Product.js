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
}, { timestamps: true });

ProductSchema.index({ title: "text", description: "text", brand: "text", category: "text" });

module.exports = mongoose.model("Product", ProductSchema);