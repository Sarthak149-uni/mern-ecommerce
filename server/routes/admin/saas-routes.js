const express = require("express");
const { authMiddleware, adminMiddleware } = require("../../middleware/auth");
const { adminGetPaymentRequests, adminUpdatePaymentSettings, adminReviewPaymentRequest } = require("../../controllers/saas/manual-payments-controller");
const router = express.Router();
router.use(authMiddleware, adminMiddleware);
router.get("/payment-requests", adminGetPaymentRequests);
router.put("/payment-settings", adminUpdatePaymentSettings);
router.patch("/payment-requests/:requestId/review", adminReviewPaymentRequest);
module.exports = router;
