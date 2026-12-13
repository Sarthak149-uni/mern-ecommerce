const { syncFlipkartCatalogue } = require("./flipkart-catalogue-service");

let running = false;
const INTERVAL_MS = 12 * 60 * 60 * 1000;

const runScheduledSync = async () => {
  if (running) return;
  if (!process.env.FLIPKART_AFFILIATE_ID || !process.env.FLIPKART_AFFILIATE_TOKEN) {
    console.log("Flipkart catalogue sync is waiting for affiliate API credentials.");
    return;
  }
  running = true;
  try {
    const result = await syncFlipkartCatalogue();
    console.log("Scheduled Flipkart catalogue sync completed:", result);
  } catch (error) {
    console.error("Scheduled Flipkart catalogue sync failed:", error.message);
  } finally {
    running = false;
  }
};

const startFlipkartCatalogueScheduler = () => {
  const initial = setTimeout(runScheduledSync, 30000);
  initial.unref?.();
  const interval = setInterval(runScheduledSync, INTERVAL_MS);
  interval.unref?.();
};

module.exports = { startFlipkartCatalogueScheduler };
