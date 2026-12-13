const express = require("express");
const { authMiddleware } = require("../../middleware/auth");
const { getMyStores, createStore } = require("../../controllers/saas/stores-controller");

const router = express.Router();

router.use(authMiddleware);
router.get("/mine", getMyStores);
router.post("/", createStore);

module.exports = router;
