const Order = require("../../models/Order");
const Product = require("../../models/Product");
const ProductReview = require("../../models/Review");

const addProductReview = async (req, res) => {
  try {
    const { productId, reviewMessage, reviewValue } = req.body || {};
    const userId = req.user.id;
    const rating = Number(reviewValue);

    if (!productId || typeof reviewMessage !== "string" || !reviewMessage.trim() || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: "Provide a product, review and rating from 1 to 5." });
    }

    const order = await Order.findOne({
      userId,
      paymentStatus: "paid",
      "cartItems.productId": productId,
    });
    if (!order) {
      return res.status(403).json({ success: false, message: "You must purchase this product before reviewing it." });
    }

    const user = await require("../../models/User").findById(userId).select("userName");
    const review = await ProductReview.findOneAndUpdate(
      { productId, userId },
      { $setOnInsert: { productId, userId, userName: user?.userName || "Customer", reviewMessage: reviewMessage.trim(), reviewValue: rating } },
      { new: true, upsert: true, runValidators: true }
    );

    const reviews = await ProductReview.find({ productId });
    const averageReview = reviews.reduce((sum, item) => sum + item.reviewValue, 0) / (reviews.length || 1);
    await Product.findByIdAndUpdate(productId, { averageReview });

    return res.status(201).json({ success: true, data: review });
  } catch (error) {
    console.error("Add review error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to save review." });
  }
};

const getProductReviews = async (req, res) => {
  try {
    const reviews = await ProductReview.find({ productId: req.params.productId });
    return res.status(200).json({ success: true, data: reviews });
  } catch (error) {
    console.error("Get reviews error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to fetch reviews." });
  }
};

module.exports = { addProductReview, getProductReviews };