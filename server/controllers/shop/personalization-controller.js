const mongoose = require("mongoose");
const User = require("../../models/User");
const Product = require("../../models/Product");

const MAX_RECENTLY_VIEWED = 12;
const MAX_RECOMMENDATIONS = 8;

function validProductId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

const getPersonalization = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select("wishlist recentlyViewed")
      .populate({ path: "wishlist", select: "image title category brand price salePrice totalStock listingType merchantName affiliateNetwork sourceProvider sourceInStock" })
      .populate({ path: "recentlyViewed.product", select: "image title category brand price salePrice totalStock listingType merchantName affiliateNetwork sourceProvider sourceInStock" })
      .lean();

    if (!user) return res.status(404).json({ success: false, message: "Customer account not found." });

    const wishlist = (user.wishlist || []).filter(Boolean);
    const recentlyViewed = (user.recentlyViewed || [])
      .filter((entry) => entry.product)
      .sort((a, b) => new Date(b.viewedAt) - new Date(a.viewedAt))
      .map((entry) => ({ ...entry.product, viewedAt: entry.viewedAt }));

    const seeds = [...recentlyViewed, ...wishlist];
    const categories = [...new Set(seeds.map((product) => product.category).filter(Boolean))];
    const brands = [...new Set(seeds.map((product) => product.brand).filter(Boolean))];
    const excludedIds = [...new Map([...wishlist, ...recentlyViewed].map((product) => [String(product._id), product._id])).values()];

    let recommendationQuery = {};
    if (categories.length || brands.length) {
      recommendationQuery = {
        $or: [
          ...(categories.length ? [{ category: { $in: categories } }] : []),
          ...(brands.length ? [{ brand: { $in: brands } }] : []),
        ],
      };
    }
    if (excludedIds.length) recommendationQuery._id = { $nin: excludedIds };

    let recommendations = await Product.find(recommendationQuery)
      .sort({ averageReview: -1, createdAt: -1 })
      .limit(MAX_RECOMMENDATIONS)
      .select("image title category brand price salePrice totalStock listingType merchantName affiliateNetwork sourceProvider sourceInStock")
      .lean();

    if (!recommendations.length) {
      recommendations = await Product.find(excludedIds.length ? { _id: { $nin: excludedIds } } : {})
        .sort({ createdAt: -1 })
        .limit(MAX_RECOMMENDATIONS)
        .select("image title category brand price salePrice totalStock listingType merchantName affiliateNetwork sourceProvider sourceInStock")
        .lean();
    }

    return res.status(200).json({
      success: true,
      data: {
        wishlist,
        wishlistIds: wishlist.map((product) => String(product._id)),
        recentlyViewed,
        recommendations,
      },
    });
  } catch (error) {
    console.error("Fetch customer personalization error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to load your shopping preferences." });
  }
};

const toggleWishlist = async (req, res) => {
  try {
    const { productId } = req.params;
    if (!validProductId(productId)) return res.status(400).json({ success: false, message: "Invalid product identifier." });
    const productExists = await Product.exists({ _id: productId });
    if (!productExists) return res.status(404).json({ success: false, message: "Product not found." });

    const user = await User.findById(req.user.id).select("wishlist");
    if (!user) return res.status(404).json({ success: false, message: "Customer account not found." });
    const alreadySaved = user.wishlist.some((id) => String(id) === productId);

    if (alreadySaved) {
      await User.updateOne({ _id: user._id }, { $pull: { wishlist: new mongoose.Types.ObjectId(productId) } });
    } else {
      await User.updateOne({ _id: user._id }, { $addToSet: { wishlist: new mongoose.Types.ObjectId(productId) } });
    }

    return res.status(200).json({ success: true, wishlisted: !alreadySaved, productId });
  } catch (error) {
    console.error("Update wishlist error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to update your wishlist." });
  }
};

const trackRecentlyViewed = async (req, res) => {
  try {
    const { productId } = req.params;
    if (!validProductId(productId)) return res.status(400).json({ success: false, message: "Invalid product identifier." });
    const productExists = await Product.exists({ _id: productId });
    if (!productExists) return res.status(404).json({ success: false, message: "Product not found." });

    await User.updateOne(
      { _id: req.user.id },
      {
        $pull: { recentlyViewed: { product: new mongoose.Types.ObjectId(productId) } },
      }
    );
    await User.updateOne(
      { _id: req.user.id },
      {
        $push: {
          recentlyViewed: {
            $each: [{ product: new mongoose.Types.ObjectId(productId), viewedAt: new Date() }],
            $position: 0,
            $slice: MAX_RECENTLY_VIEWED,
          },
        },
      }
    );
    return res.status(200).json({ success: true, message: "Recently viewed activity saved." });
  } catch (error) {
    console.error("Track recently viewed product error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to save this browsing activity." });
  }
};

module.exports = { getPersonalization, toggleWishlist, trackRecentlyViewed };
