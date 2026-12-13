const express = require("express");
const { authMiddleware } = require("../../middleware/auth");
const { upload } = require("../../helpers/cloudinary");
const { uploadPaymentProof } = require("../../controllers/saas/payment-proof-controller");
const { getPaymentOptions, submitPaymentRequest, getMyPaymentRequests } = require("../../controllers/saas/manual-payments-controller");
const { getPlans, getMyStores, createStore, cancelSubscription, updateStoreBranding, uploadStoreLogo } = require("../../controllers/saas/stores-controller");
const { getStoreAnalytics } = require("../../controllers/saas/store-analytics-controller");
const {
  listStoreProducts,
  createStoreProduct,
  deleteStoreProduct,
  getPublicStore,
  redirectStoreProduct,
} = require("../../controllers/saas/store-products-controller");

const router = express.Router();

router.get("/plans", getPlans);
router.get("/payment-options", getPaymentOptions);
router.get("/public/:slug", getPublicStore);
router.get("/public/:slug/out/:productId", redirectStoreProduct);

router.use(authMiddleware);
router.get("/mine", getMyStores);
router.post("/", createStore);
router.post("/:storeId/subscription/cancel", cancelSubscription);
router.put("/:storeId/branding", updateStoreBranding);
router.post("/:storeId/logo", upload.single("store_logo"), uploadStoreLogo);
router.post("/payment-proof", upload.single("payment_proof"), uploadPaymentProof);
router.post("/payment-requests", submitPaymentRequest);
router.get("/payment-requests/mine", getMyPaymentRequests);
router.get("/:storeId/analytics", getStoreAnalytics);
router.get("/:storeId/products", listStoreProducts);
router.post("/:storeId/products", createStoreProduct);
router.delete("/:storeId/products/:productId", deleteStoreProduct);

module.exports = router;
