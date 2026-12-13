const Store = require("../../models/Store");
const StoreProduct = require("../../models/StoreProduct");
const Product = require("../../models/Product");
const StoreClick = require("../../models/StoreClick");
const Subscription = require("../../models/Subscription");

const getStoreAnalytics = async (req, res) => {
  const requestedDays = Number(req.query.days || 30);
  const days = [7, 30, 90].includes(requestedDays) ? requestedDays : 30;
  try {
    const store = await Store.findOne({ _id: req.params.storeId, ownerUserId: req.user.id, status: "active" })
      .select("_id name slug affiliateMode");
    if (!store) return res.status(404).json({ success: false, message: "Store not found." });

    const end = new Date();
    const start = new Date(end);
    start.setUTCHours(0, 0, 0, 0);
    start.setUTCDate(start.getUTCDate() - (days - 1));

    const [clicks, daily, topProducts, merchants, ownerProductCount, platformProductCount, subscription] = await Promise.all([
      StoreClick.countDocuments({ storeId: store._id, clickedAt: { $gte: start, $lte: end } }),
      StoreClick.aggregate([
        { $match: { storeId: store._id, clickedAt: { $gte: start, $lte: end } } },
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$clickedAt", timezone: "UTC" } }, clicks: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      StoreClick.aggregate([
        { $match: { storeId: store._id, clickedAt: { $gte: start, $lte: end } } },
        { $group: { _id: "$productId", title: { $first: "$productTitle" }, merchant: { $first: "$merchantName" }, clicks: { $sum: 1 } } },
        { $sort: { clicks: -1 } }, { $limit: 5 },
      ]),
      StoreClick.aggregate([
        { $match: { storeId: store._id, clickedAt: { $gte: start, $lte: end } } },
        { $group: { _id: "$merchantName", clicks: { $sum: 1 } } },
        { $sort: { clicks: -1 } }, { $limit: 8 },
      ]),
      StoreProduct.countDocuments({ storeId: store._id, status: "active" }),
      store.affiliateMode === "owner" ? 0 : Product.countDocuments({ listingType: "affiliate", affiliateUrl: { $ne: "" }, sourceInStock: true }),
      Subscription.findOne({ storeId: store._id, ownerUserId: req.user.id }).lean(),
    ]);

    const dailyMap = new Map(daily.map((item) => [item._id, item.clicks]));
    const trend = [];
    for (let index = 0; index < days; index += 1) {
      const date = new Date(start);
      date.setUTCDate(start.getUTCDate() + index);
      const key = date.toISOString().slice(0, 10);
      trend.push({ date: key, clicks: dailyMap.get(key) || 0 });
    }

    return res.status(200).json({
      success: true,
      data: {
        store: { id: store._id, name: store.name, slug: store.slug, affiliateMode: store.affiliateMode },
        rangeDays: days,
        summary: {
          clicks,
          products: ownerProductCount + platformProductCount,
          ownerProducts: ownerProductCount,
          platformCatalogueSize: platformProductCount,
          planCode: subscription?.planCode || "free",
          subscriptionStatus: subscription?.status || "active",
          periodEnd: subscription?.currentPeriodEnd || null,
        },
        trend,
        topProducts: topProducts.map((item) => ({ id: String(item._id), title: item.title || "Product", merchant: item.merchant || "Unknown", clicks: item.clicks })),
        merchants: merchants.map((item) => ({ name: item._id || "Unknown", clicks: item.clicks })),
        trackingNote: "Clicks count successful outbound affiliate redirects from this storefront. Purchases and commissions are not available unless the affiliate network supplies conversion reporting.",
      },
    });
  } catch (error) {
    console.error("Store analytics error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to load store analytics." });
  }
};

module.exports = { getStoreAnalytics };
