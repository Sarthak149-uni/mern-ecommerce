const express = require("express");
const { authMiddleware } = require("../../middleware/auth");
const {
  getPersonalization,
  toggleWishlist,
  trackRecentlyViewed,
} = require("../../controllers/shop/personalization-controller");

const router = express.Router();

router.use(authMiddleware);
router.get("/", getPersonalization);
router.post("/wishlist/:productId", toggleWishlist);
router.post("/recently-viewed/:productId", trackRecentlyViewed);

module.exports = router;
