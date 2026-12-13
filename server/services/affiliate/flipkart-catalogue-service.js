const Product = require("../../models/Product");

const API_HOST = "affiliate-api.flipkart.net";
const MAX_PAGES_PER_CATEGORY = Number(process.env.FLIPKART_MAX_PAGES_PER_CATEGORY || 1000);
const PAGE_DELAY_MS = 250;

const credentials = () => ({
  trackingId: process.env.FLIPKART_AFFILIATE_ID,
  token: process.env.FLIPKART_AFFILIATE_TOKEN,
});

const requestJson = async (url) => {
  const parsed = new URL(url);
  if (parsed.protocol !== "https:" || parsed.hostname !== API_HOST) {
    throw new Error("Flipkart returned an unexpected feed URL.");
  }
  const { trackingId, token } = credentials();
  const response = await fetch(parsed.toString(), {
    headers: { "Fk-Affiliate-Id": trackingId, "Fk-Affiliate-Token": token, Accept: "application/json" },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) {
    const error = new Error(`Flipkart API returned HTTP ${response.status}.`);
    error.status = response.status;
    throw error;
  }
  return response.json();
};

const pickImage = (imageUrls = {}) =>
  imageUrls["400x400"] || imageUrls["275x275"] || imageUrls["200x200"] ||
  imageUrls["1100x1360"] || Object.values(imageUrls)[0] || "";

const categoryPath = (identifier) => {
  const paths = identifier?.categoryPaths?.categoryPath;
  if (!Array.isArray(paths) || !paths.length) return "Flipkart";
  const first = Array.isArray(paths[0]) ? paths[0][0] : paths[0];
  return first?.title?.split(">").filter(Boolean).pop()?.trim() || "Flipkart";
};

// Keep imported products compatible with the storefront's existing category filters.
const storefrontCategory = (identifier, title = "") => {
  const paths = identifier?.categoryPaths?.categoryPath || [];
  const pathText = paths.flatMap((path) => Array.isArray(path) ? path : [path])
    .map((entry) => entry?.title || "").join(" ").toLowerCase();
  const searchable = `${pathText} ${title}`.toLowerCase();
  if (/beauty|skin|makeup|cosmetic|personal care|grooming|fragrance/.test(searchable)) return "beauty";
  if (/footwear|shoe|sandal|sneaker|slipper/.test(searchable)) return "footwear";
  if (/mobile|laptop|computer|electronics|camera|television|audio|headphone|smartwatch/.test(searchable)) return "electronics";
  if (/home|kitchen|furniture|appliance|decor|cookware/.test(searchable)) return "home-kitchen";
  if (/sports|fitness|gym|outdoor|cycling/.test(searchable)) return "sports";
  if (/kids|kid's|baby|infant|toys/.test(searchable)) return "kids";
  if (/women|woman|girl|ladies/.test(searchable)) return "women";
  if (/men|man|boy|gents/.test(searchable)) return "men";
  return "accessories";
};

const normalizeFeedItem = (item, categoryName) => {
  const base = item?.productBaseInfo || {};
  const identifier = base.productIdentifier || {};
  const attributes = base.productAttributes || {};
  const productId = identifier.productId;
  const title = attributes.title;
  const price = Number(attributes.sellingPrice?.amount ?? attributes.sellingPrice ?? 0);
  const destination = attributes.productUrl;
  if (!productId || !title || !Number.isFinite(price) || price < 0 || !destination) return null;
  let affiliateUrl;
  try {
    const url = new URL(destination);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (url.protocol === "http:") url.protocol = "https:";
    affiliateUrl = url.toString();
  } catch { return null; }

  const image = pickImage(attributes.imageUrls || {});
  const safeImage = image.startsWith("http://") ? image.replace(/^http:\/\//i, "https://") : image;
  const description = String(attributes.productDescription || "").slice(0, 5000);
  const brand = String(attributes.productBrand || "Flipkart").slice(0, 100);
  return {
    sourceProvider: "flipkart",
    sourceProductId: String(productId),
    sourceCategory: categoryName,
    sourceInStock: attributes.inStock === true,
    sourceLastSyncedAt: new Date(),
    title: String(title).slice(0, 160),
    description,
    category: storefrontCategory(identifier, title),
    brand,
    price,
    salePrice: 0,
    image: safeImage,
    totalStock: 0,
    listingType: "affiliate",
    merchantName: "Flipkart",
    affiliateNetwork: "Flipkart Affiliate",
    affiliateUrl,
  };
};

const syncFlipkartCatalogue = async () => {
  const { trackingId, token } = credentials();
  if (!trackingId || !token) {
    const error = new Error("Flipkart affiliate credentials are not configured on the backend.");
    error.status = 503;
    throw error;
  }

  const directory = await requestJson(`https://${API_HOST}/affiliate/api/${encodeURIComponent(trackingId)}.json`);
  const listings = directory?.apiGroups?.affiliate?.apiListings || {};
  const categories = Object.entries(listings);
  if (!categories.length) throw new Error("Flipkart returned no product categories.");

  let imported = 0;
  let skipped = 0;
  let categoriesProcessed = 0;

  for (const [categoryKey, listing] of categories) {
    const variants = listing?.availableVariants || {};
    const selected = variants["v1.1.0"] || variants["v0.1.0"] || Object.values(variants)[0];
    let nextUrl = selected?.get;
    if (!nextUrl) { skipped += 1; continue; }

    let pageCount = 0;
    while (nextUrl && pageCount < MAX_PAGES_PER_CATEGORY) {
      const page = await requestJson(nextUrl);
      const items = page?.productInfoList || [];
      const operations = [];
      for (const item of items) {
        const normalized = normalizeFeedItem(item, categoryKey);
        if (!normalized) { skipped += 1; continue; }
        operations.push({
          updateOne: {
            filter: { sourceProvider: "flipkart", sourceProductId: normalized.sourceProductId },
            update: { $set: normalized, $setOnInsert: { affiliateClicks: 0, averageReview: 0 } },
            upsert: true,
          },
        });
      }
      if (operations.length) {
        const result = await Product.bulkWrite(operations, { ordered: false });
        imported += (result.upsertedCount || 0) + (result.modifiedCount || 0);
      }
      nextUrl = page?.nextUrl || null;
      pageCount += 1;
      if (nextUrl) await new Promise((resolve) => setTimeout(resolve, PAGE_DELAY_MS));
    }
    categoriesProcessed += 1;
  }

  return { categoriesProcessed, productsUpsertedOrUpdated: imported, skipped, syncedAt: new Date().toISOString() };
};

module.exports = { syncFlipkartCatalogue };
