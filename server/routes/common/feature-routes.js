const express = require("express");
const {
  addFeatureImage,
  getFeatureImages,
} = require("../../controllers/common/feature-controller");
const { authMiddleware, adminMiddleware } = require("../../middleware/auth");

const router = express.Router();

// Reading homepage carousel images is public; changing them is administrator-only.
router.get("/get", getFeatureImages);
router.post("/add", authMiddleware, adminMiddleware, addFeatureImage);

module.exports = router;
