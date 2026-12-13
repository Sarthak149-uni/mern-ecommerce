const mongoose = require("mongoose");
const Product = require("../../models/Product");

const getFilteredProducts = async (req, res) => {
  try {
    const { category = [], brand = [], sortBy = "price-lowtohigh" } = req.query;
    const filters = {};
    if (category.length) filters.category = { $in: category.split(",") };
    if (brand.length) filters.brand = { $in: brand.split(",") };
    const sort = {};
    switch (sortBy) {
      case "price-lowtohigh": sort.price = 1; break;
      case "price-hightolow": sort.price = -1; break;
      case "title-atoz": sort.title = 1; break;
      case "title-ztoa": sort.title = -1; break;
      default: sort.createdAt = -1;
    }
    const products = await Product.find(filters).sort(sort);
    return res.status(200).json({ success: true, data: products });
  } catch (error) {
    console.error("Fetch shop products error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to fetch products." });
  }
};

const getProductDetails = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ success: false, message: "Invalid product identifier." });
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: "Product not found." });
    return res.status(200).json({ success: true, data: product });
  } catch (error) {
    console.error("Fetch product details error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to fetch product details." });
  }
};

const redirectAffiliateClick = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ success: false, message: "Invalid product identifier." });
    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, listingType: "affiliate", affiliateUrl: { $ne: "" } },
      { $inc: { affiliateClicks: 1 } },
      { new: true }
    );
    if (!product) return res.status(404).json({ success: false, message: "Affiliate destination is not configured." });
    let destination;
    try { destination = new URL(product.affiliateUrl); }
    catch { return res.status(500).json({ success: false, message: "Affiliate destination is invalid." }); }
    if (destination.protocol !== "https:") return res.status(500).json({ success: false, message: "Affiliate destination must use HTTPS." });
    return res.redirect(302, destination.toString());
  } catch (error) {
    console.error("Affiliate redirect error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to open merchant destination." });
  }
};

module.exports = { getFilteredProducts, getProductDetails, redirectAffiliateClick };
