const express = require("express");
const {
  getFilteredProducts,
  getProductDetails,
  redirectAffiliateClick,
} = require("../../controllers/shop/products-controller");

const router = express.Router();

router.get("/get", getFilteredProducts);
router.get("/out/:id", redirectAffiliateClick);
router.get("/get/:id", getProductDetails);

module.exports = router;
