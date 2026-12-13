const express = require("express");
const { authMiddleware } = require("../../middleware/auth");
const { getPlans, getMyStores, createStore } = require("../../controllers/saas/stores-controller");
const {
  listStoreProducts,
  createStoreProduct,
  deleteStoreProduct,
  getPublicStore,
  redirectStoreProduct,
} = require("../../controllers/saas/store-products-controller");

const router = express.Router();

router.get("/plans", getPlans);
router.get("/public/:slug", getPublicStore);
router.get("/public/:slug/out/:productId", redirectStoreProduct);

router.use(authMiddleware);
router.get("/mine", getMyStores);
router.post("/", createStore);
router.get("/:storeId/products", listStoreProducts);
router.post("/:storeId/products", createStoreProduct);
router.delete("/:storeId/products/:productId", deleteStoreProduct);

module.exports = router;
