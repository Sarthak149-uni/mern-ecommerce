const { syncFlipkartCatalogue } = require("../../services/affiliate/flipkart-catalogue-service");

const syncFlipkartProducts = async (_req, res) => {
  try {
    const result = await syncFlipkartCatalogue();
    return res.status(200).json({ success: true, message: "Flipkart catalogue synchronisation completed.", data: result });
  } catch (error) {
    console.error("Flipkart catalogue sync error:", error.message);
    return res.status(error.status || 502).json({
      success: false,
      message: error.status === 503 ? error.message : "Flipkart catalogue synchronisation failed. Check backend logs and affiliate API status.",
    });
  }
};

module.exports = { syncFlipkartProducts };
