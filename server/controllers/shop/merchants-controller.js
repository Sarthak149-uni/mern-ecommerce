const merchants = require("../../config/affiliate-merchants");
const MerchantClick = require("../../models/MerchantClick");

const listMerchants = (_req, res) => {
  const data = merchants.map(({ slug, name, categories, description }) => ({
    slug, name, categories, description,
  }));
  return res.status(200).json({ success: true, data });
};

const redirectMerchant = async (req, res) => {
  const merchant = merchants.find((item) => item.slug === req.params.slug);
  if (!merchant) {
    return res.status(404).json({ success: false, message: "Merchant not found." });
  }

  try {
    await MerchantClick.findOneAndUpdate(
      { merchantSlug: merchant.slug },
      { $inc: { clicks: 1 }, $set: { lastClickedAt: new Date() } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    return res.redirect(302, merchant.affiliateUrl);
  } catch (error) {
    console.error("Merchant redirect tracking error:", error.message);
    // Keep the shopping journey available if analytics storage is temporarily unavailable.
    return res.redirect(302, merchant.affiliateUrl);
  }
};

module.exports = { listMerchants, redirectMerchant };
