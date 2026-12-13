const Product = require("../../models/Product");

const MAX_IMPORT_ROWS = 200;
const allowedMerchants = new Set(["Myntra", "Flipkart", "AJIO", "Dot & Key", "mCaffeine", "The Man Company", "Nykaa", "Dr. Sheth's"]);

const validHttpsUrl = (value) => {
  try { return new URL(value).protocol === "https:"; } catch { return false; }
};

const importAffiliateProducts = async (req, res) => {
  try {
    const rows = req.body?.products;
    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({ success: false, message: "Upload a CSV containing at least one product row." });
    }
    if (rows.length > MAX_IMPORT_ROWS) {
      return res.status(400).json({ success: false, message: `Import is limited to ${MAX_IMPORT_ROWS} products per upload.` });
    }

    const errors = [];
    const operations = [];
    const seenProducts = new Set();
    rows.forEach((row, index) => {
      const line = index + 2;
      const required = ["title", "category", "brand", "price", "merchantName", "affiliateUrl"];
      const missing = required.filter((key) => typeof row?.[key] !== "string" || !row[key].trim());
      const price = Number(row?.price);
      if (missing.length) { errors.push({ row: line, message: `Missing fields: ${missing.join(", ")}.` }); return; }
      if (!allowedMerchants.has(row.merchantName.trim())) { errors.push({ row: line, message: "Merchant must be one of the supported marketplace merchants." }); return; }
      if (!Number.isFinite(price) || price < 0) { errors.push({ row: line, message: "Price must be a non-negative number." }); return; }
      if (!validHttpsUrl(row.affiliateUrl.trim())) { errors.push({ row: line, message: "Affiliate URL must be a valid HTTPS Profit Link." }); return; }
      const merchantName = row.merchantName.trim();
      const affiliateUrl = row.affiliateUrl.trim();
      const productKey = `${merchantName.toLowerCase()}|${affiliateUrl}`;
      if (seenProducts.has(productKey)) { errors.push({ row: line, message: "This merchant and affiliate URL appear more than once in the CSV." }); return; }
      seenProducts.add(productKey);
      if (row.title.trim().length > 160 || row.description?.length > 5000) { errors.push({ row: line, message: "Title or description exceeds the allowed length." }); return; }
      if (row.image && !validHttpsUrl(row.image.trim())) { errors.push({ row: line, message: "Image URL must use HTTPS." }); return; }
      const productFields = {
        title: row.title.trim(), description: String(row.description || "").trim(),
        category: row.category.trim(), brand: row.brand.trim(), price, salePrice: 0,
        totalStock: 0, averageReview: 0, listingType: "affiliate",
        merchantName, affiliateNetwork: "EarnKaro",
        affiliateUrl, image: String(row.image || "").trim(),
        sourceProvider: "manual", sourceProductId: "", sourceCategory: "",
        sourceInStock: true, sourceLastSyncedAt: new Date(),
      };
      operations.push({
        updateOne: {
          filter: { listingType: "affiliate", merchantName, affiliateUrl },
          update: {
            $set: productFields,
            $setOnInsert: { affiliateClicks: 0 },
          },
          upsert: true,
        },
      });oduct = require("../../models/Product");

const MAX_IMPORT_ROWS = 200;
const allowedMerchants = new Set(["Myntra", "Flipkart", "AJIO", "Dot & Key", "mCaffeine", "The Man Company", "Nykaa", "Dr. Sheth's"]);

const validHttpsUrl = (value) => {
  try { return new URL(value).protocol === "https:"; } catch { return false; }
};

const importAffiliateProducts = async (req, res) => {
  try {
    const rows = req.body?.products;
    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({ success: false, message: "Upload a CSV containing at least one product row." });
    }
    if (rows.length > MAX_IMPORT_ROWS) {
      return res.status(400).json({ success: false, message: `Import is limited to ${MAX_IMPORT_ROWS} products per upload.` });
    }

    const errors = [];
    const operations = [];
    const seenProducts = new Set();
    rows.forEach((row, index) => {
      const line = index + 2;
      const required = ["title", "category", "brand", "price", "merchantName", "affiliateUrl"];
      const missing = required.filter((key) => typeof row?.[key] !== "string" || !row[key].trim());
      const price = Number(row?.price);
      if (missing.length) { errors.push({ row: line, message: `Missing fields: ${missing.join(", ")}.` }); return; }
      if (!allowedMerchants.has(row.merchantName.trim())) { errors.push({ row: line, message: "Merchant must be one of the supported marketplace merchants." }); return; }
      if (!Number.isFinite(price) || price < 0) { errors.push({ row: line, message: "Price must be a non-negative number." }); return; }
      if (!validHttpsUrl(row.affiliateUrl.trim())) { errors.push({ row: line, message: "Affiliate URL must be a valid HTTPS Profit Link." }); return; }
      const merchantName = row.merchantName.trim();
      const affiliateUrl = row.affiliateUrl.trim();
      const productKey = `${merchantName.toLowerCase()}|${affiliateUrl}`;
      if (seenProducts.has(productKey)) { errors.push({ row: line, message: "This merchant and affiliate URL appear more than once in the CSV." }); return; }
      seenProducts.add(productKey);
      if (row.title.trim().length > 160 || row.description?.length > 5000) { errors.push({ row: line, message: "Title or description exceeds the allowed length." }); return; }
      if (row.image && !validHttpsUrl(row.image.trim())) { errors.push({ row: line, message: "Image URL must use HTTPS." }); return; }
      operations.push({
        insertOne: {
          document: {
            title: row.title.trim(), description: String(row.description || "").trim(),
            category: row.category.trim(), brand: row.brand.trim(), price, salePrice: 0,
            totalStock: 0, averageReview: 0, listingType: "affiliate",
            merchantName: row.merchantName.trim(), affiliateNetwork: "EarnKaro",
            affiliateUrl: row.affiliateUrl.trim(), image: String(row.image || "").trim(),
            sourceProvider: "manual", sourceProductId: "", sourceCategory: "",
            sourceInStock: true, sourceLastSyncedAt: new Date(), affiliateClicks: 0,
          },
        },
      });
    });

    if (errors.length) return res.status(400).json({ success: false, message: "Some rows need correction. No products were imported.", errors });
    const result = await Product.bulkWrite(operations, { ordered: true });
    const added = result.upsertedCount || 0;
    const updated = result.modifiedCount || 0;
    return res.status(200).json({
      success: true,
      message: "Affiliate catalogue import completed.",
      data: { added, updated, unchanged: Math.max(0, rows.length - added - updated), processed: rows.length, limit: MAX_IMPORT_ROWS },
    });
  } catch (error) {
    console.error("Manual affiliate import error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to import affiliate products." });
  }
};

module.exports = { importAffiliateProducts };
