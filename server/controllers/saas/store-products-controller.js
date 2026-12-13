const Store = require("../../models/Store");
const StoreProduct = require("../../models/StoreProduct");
const Subscription = require("../../models/Subscription");
const { getPlan } = require("../../services/saas/plan-entitlements");

const isHttpsUrl = (value) => {
  try { return new URL(value).protocol === "https:"; } catch { return false; }
};

const getOwnedStore = async (storeId, ownerUserId) => Store.findOne({
  _id: storeId,
  ownerUserId,
  status: "active",
});

const listStoreProducts = async (req, res) => {
  try {
    const store = await getOwnedStore(req.params.storeId, req.user.id);
    if (!store) return res.status(404).json({ success: false, message: "Store not found." });
    const products = await StoreProduct.find({ storeId: store._id }).sort({ createdAt: -1 }).lean();
    return res.status(200).json({ success: true, data: products });
  } catch (error) {
    console.error("List store products error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to load store products." });
  }
};

const createStoreProduct = async (req, res) => {
  const { title, description = "", category, brand = "", image = "", price, merchantName, affiliateUrl, affiliateNetwork = "" } = req.body || {};
  const numericPrice = Number(price);
  if (typeof title !== "string" || title.trim().length < 2 || title.trim().length > 160 ||
      typeof category !== "string" || !category.trim() || category.trim().length > 80 ||
      !Number.isFinite(numericPrice) || numericPrice < 0 ||
      typeof merchantName !== "string" || !merchantName.trim() || merchantName.trim().length > 80 ||
      typeof affiliateUrl !== "string" || !isHttpsUrl(affiliateUrl.trim())) {
    return res.status(400).json({ success: false, message: "Provide a product title, category, valid price, merchant and HTTPS affiliate URL." });
  }
  if (description.length > 3000 || brand.length > 80 || image.length > 2048 || affiliateNetwork.length > 80) {
    return res.status(400).json({ success: false, message: "One or more product fields exceed the allowed length." });
  }
  if (image && !isHttpsUrl(image)) {
    return res.status(400).json({ success: false, message: "Product image must use an HTTPS URL." });
  }
  try {
    const store = await getOwnedStore(req.params.storeId, req.user.id);
    if (!store) return res.status(404).json({ success: false, message: "Store not found." });
    const subscription = await Subscription.findOne({ storeId: store._id, ownerUserId: req.user.id }).lean();
    const plan = getPlan(subscription?.planCode);
    const currentProductCount = await StoreProduct.countDocuments({ storeId: store._id });
    if (currentProductCount >= plan.productLimit) {
      return res.status(403).json({
        success: false,
        code: "PLAN_PRODUCT_LIMIT",
        message: "You have reached the product limit for your " + plan.name + " plan. Upgrade your plan to add more products.",
        data: { planCode: plan.code, productLimit: plan.productLimit, productCount: currentProductCount },
      });
    }
    const product = await StoreProduct.create({
      storeId: store._id,
      ownerUserId: req.user.id,
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      brand: brand.trim(),
      image: image.trim(),
      price: numericPrice,
      merchantName: merchantName.trim(),
      affiliateUrl: affiliateUrl.trim(),
      affiliateNetwork: affiliateNetwork.trim(),
      status: "active",
    });
    return res.status(201).json({ success: true, data: product });
  } catch (error) {
    console.error("Create store product error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to add this product." });
  }
};

const deleteStoreProduct = async (req, res) => {
  try {
    const store = await getOwnedStore(req.params.storeId, req.user.id);
    if (!store) return res.status(404).json({ success: false, message: "Store not found." });
    const product = await StoreProduct.findOneAndDelete({
      _id: req.params.productId,
      storeId: store._id,
      ownerUserId: req.user.id,
    });
    if (!product) return res.status(404).json({ success: false, message: "Product not found." });
    return res.status(200).json({ success: true, message: "Product removed from your store." });
  } catch (error) {
    console.error("Delete store product error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to remove this product." });
  }
};

const getPublicStore = async (req, res) => {
  try {
    const store = await Store.findOne({ slug: req.params.slug, status: "active" })
      .select("name slug description logo theme affiliateMode");
    if (!store) return res.status(404).json({ success: false, message: "Store not found." });
    const products = await StoreProduct.find({ storeId: store._id, status: "active" })
      .select("-affiliateUrl -ownerUserId")
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data: { store, products } });
  } catch (error) {
    console.error("Public store error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to load this storefront." });
  }
};

const redirectStoreProduct = async (req, res) => {
  try {
    const store = await Store.findOne({ slug: req.params.slug, status: "active" }).select("_id");
    if (!store) return res.status(404).json({ success: false, message: "Store not found." });
    const product = await StoreProduct.findOneAndUpdate(
      { _id: req.params.productId, storeId: store._id, status: "active" },
      { $inc: { clicks: 1 } },
      { new: true, projection: { affiliateUrl: 1 } }
    );
    if (!product || !isHttpsUrl(product.affiliateUrl)) {
      return res.status(404).json({ success: false, message: "Product link not found." });
    }
    return res.redirect(302, product.affiliateUrl);
  } catch (error) {
    console.error("Store affiliate redirect error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to open this merchant link." });
  }
};

module.exports = {
  listStoreProducts,
  createStoreProduct,
  deleteStoreProduct,
  getPublicStore,
  redirectStoreProduct,
};
