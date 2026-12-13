const express = require("express");
const { listMerchants, redirectMerchant } = require("../../controllers/shop/merchants-controller");

const router = express.Router();

router.get("/", listMerchants);
router.get("/:slug/out", redirectMerchant);

module.exports = router;
