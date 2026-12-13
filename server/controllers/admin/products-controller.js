const mongoose = require("mongoose");
const { imageUploadUtil } = require("../../helpers/cloudinary");
const Product = require("../../models/Product");

const handleImageUpload = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "Choose an image file." });
    const dataUri = "data:" + req.file.mimetype + ";base64," + Buffer.from(req.file.buffer).toString("base64");
    const result = await imageUploadUtil(dataUri);
    return res.status(200).json({ success: true, result });
  } catch (error) {
    console.error("Image upload error:", error.message);
    return res.status(503).json({ success: false, message: error.message.includes("not configured") ? error.message : "Image upload failed." });
  }
};

const validHttpsUrl = (value) => {
  if (!value) return true;
  try { return new URL(value).protocol === "https:"; } catch { return false; }
};

const validateProduct = (data) => {
  const price = Number(data.price);
  const salePrice = data.salePrice === "" || data.salePrice == null ? 0 : Number(data.salePrice);
  const stock = Number(data.totalStock);
  const listingType = data.listingType || "inventory";
  if (typeof data.title !== "string" || !data.title.trim()) return "Product title is required.";
  if (typeof data.category !== "string" || !data.category.trim()) return "Product category is required.";
  if (typeof data.brand !== "string" || !data.brand.trim()) return "Product brand is required.";
  if (!Number.isFinite(price) || price < 0) return "Price must be a non-negative number.";
  if (!Number.isFinite(salePrice) || salePrice < 0 || (salePrice > 0 && salePrice > price)) return "Sale price must be between zero and the regular price.";
  if (!Number.isInteger(stock) || stock < 0) return "Stock must be a non-negative whole number.";
  if (!["inventory", "affiliate"].includes(listingType)) return "Choose a valid listing type.";
  if (listingType === "affiliate" && (!data.merchantName?.trim() || !data.affiliateUrl?.trim())) return "Affiliate products need a merchant name and destination URL.";
  if (listingType === "affiliate" && !validHttpsUrl(data.affiliateUrl)) return "Affiliate destination must be a valid HTTPS URL.";
  return null;
};

const normalizeProduct = (data) => ({
  ...data,
  title: data.title.trim(),
  price: Number(data.price),
  salePrice: Number(data.salePrice || 0),
  totalStock: data.listingType === "affiliate" ? 0 : Number(data.totalStock),
  listingType: data.listingType || "inventory",
  merchantName: data.merchantName?.trim() || "",
  affiliateUrl: data.affiliateUrl?.trim() || "",
  affiliateNetwork: data.affiliateNetwork?.trim() || "",
});

const addProduct = async (req, res) => {
  try {
    const error = validateProduct(req.body || {});
    if (error) return res.status(400).json({ success: false, message: error });
    const data = normalizeProduct(req.body);
    delete data.averageReview;
    delete data.affiliateClicks;
    const product = await Product.create(data);
    return res.status(201).json({ success: true, data: product });
  } catch (error) {
    console.error("Add product error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to create product." });
  }
};

const fetchAllProducts = async (_req, res) => {
  try {
    const products = await Product.find({}).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: products });
  } catch (error) {
    console.error("Fetch products error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to fetch products." });
  }
};

const editProduct = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ success: false, message: "Invalid product identifier." });
    const current = await Product.findById(req.params.id);
    if (!current) return res.status(404).json({ success: false, message: "Product not found." });
    const allowed = ["image", "title", "description", "category", "brand", "price", "salePrice", "totalStock", "listingType", "merchantName", "affiliateUrl", "affiliateNetwork"];
    const updates = {};
    for (const key of allowed) if (Object.prototype.hasOwnProperty.call(req.body || {}, key)) updates[key] = req.body[key];
    const candidate = normalizeProduct({ ...current.toObject(), ...updates });
    const error = validateProduct(candidate);
    if (error) return res.status(400).json({ success: false, message: error });
    const safeUpdates = Object.fromEntries(["image", "title", "description", "category", "brand", "price", "salePrice", "totalStock", "listingType", "merchantName", "affiliateUrl", "affiliateNetwork"].map((key) => [key, candidate[key]]));
    const updated = await Product.findByIdAndUpdate(req.params.id, { $set: safeUpdates }, { new: true, runValidators: true });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    console.error("Edit product error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to update product." });
  }
};

const deleteProduct = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ success: false, message: "Invalid product identifier." });
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: "Product not found." });
    return res.status(200).json({ success: true, message: "Product deleted successfully." });
  } catch (error) {
    console.error("Delete product error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to delete product." });
  }
};

module.exports = { handleImageUpload, addProduct, fetchAllProducts, editProduct, deleteProduct };
