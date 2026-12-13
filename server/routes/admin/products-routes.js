const express = require("express");
const {
  handleImageUpload,
  addProduct,
  editProduct,
  fetchAllProducts,
  deleteProduct,
} = require("../../controllers/admin/products-controller");
const { upload } = require("../../helpers/cloudinary");
const { syncFlipkartProducts } = require("../../controllers/admin/affiliate-sync-controller");
const { importAffiliateProducts } = require("../../controllers/admin/manual-affiliate-import-controller");
const { authMiddleware, adminMiddleware } = require("../../middleware/auth");

const router = express.Router();

// All admin product operations require an authenticated administrator.
router.use(authMiddleware, adminMiddleware);

router.post("/upload-image", upload.single("my_file"), handleImageUpload);
router.post("/add", addProduct);
router.put("/edit/:id", editProduct);
router.delete("/delete/:id", deleteProduct);
router.get("/get", fetchAllProducts);
router.post("/sync/flipkart", syncFlipkartProducts);
router.post("/import-affiliate-csv", importAffiliateProducts);

module.exports = router;