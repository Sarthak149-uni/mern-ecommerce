require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("../models/Product");

const products = [
  ["Wireless Over-Ear Headphones","electronics","Audio",2499,"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&q=85","wireless+over+ear+headphones","Everyday wireless headphones with cushioned ear cups. Demo catalogue entry; verify the exact model and live price with the merchant."],
  ["Classic Minimal Wrist Watch","accessories","Timex",1899,"https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=85","minimal+wrist+watch","Minimal everyday wristwatch style. Demo entry; confirm specifications and current price with the merchant."],
  ["Everyday Running Sneakers","footwear","Puma",3299,"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&q=85","running+sneakers","Versatile running-inspired sneakers. Demo entry; check sizes and availability with the merchant."],
  ["Urban Everyday Backpack","accessories","American Tourister",1599,"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900&q=85","everyday+backpack","A versatile backpack for commuting, college and everyday carry. Demo entry; confirm capacity and features with the merchant."],
  ["Cotton Casual Jacket","men","Levi's",2799,"https://images.unsplash.com/photo-1551028719-00167b16eac5?w=900&q=85","mens+casual+jacket","Casual layering jacket. Demo entry; check fabric, fit and size availability with the merchant."],
  ["Women's Everyday Shoulder Bag","women","Accessorize",2199,"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=900&q=85","womens+shoulder+bag","Everyday shoulder-bag style. Demo entry; confirm material and dimensions with the merchant."],
  ["Hydrating Skincare Essentials","beauty","Cetaphil",699,"https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=900&q=85","hydrating+skincare","Skincare category pick. Demo entry; check ingredients and pack size on the merchant page."],
  ["Modern Lounge Chair","home-kitchen","Home Centre",8499,"https://images.unsplash.com/photo-1503602642458-232111445657?w=900&q=85","modern+lounge+chair","Contemporary accent chair inspiration. Demo entry; verify dimensions and delivery with the merchant."],
  ["Smart Fitness Watch","electronics","boAt",2499,"https://images.unsplash.com/photo-1500917293891-ef795e70e1f6?w=900&q=85","smart+fitness+watch","Fitness-watch category pick. Demo entry; check compatibility and specifications with the merchant."],
  ["Stainless Steel Kitchen Kettle","home-kitchen","Prestige",1299,"https://images.unsplash.com/photo-1597439651585-2f5b7e314e8f?auto=format&fit=crop&w=900&q=85","stainless+steel+electric+kettle","Kitchen kettle category pick. Demo entry; verify capacity, power rating and warranty."],
  ["Adjustable Dumbbell Set","sports","Fitness",3999,"https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=900&q=85","adjustable+dumbbell+set","Home-workout equipment category pick. Demo entry; confirm weight range and included components."],
  ["Compact Mirrorless Camera","electronics","Canon",54999,"https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=900&q=85","mirrorless+camera","Mirrorless camera category pick. Demo entry; verify exact model, lens and warranty with merchant."],
].map(([title,category,brand,price,image,query,description]) => ({
  title, category, brand, price, salePrice: 0, image, description,
  merchantName: "Amazon India",
  affiliateNetwork: "Demo search link — replace with approved affiliate URL",
  affiliateUrl: `https://www.amazon.in/s?k=${query}`,
  listingType: "affiliate", totalStock: 0,
}));

async function seed() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required.");
  await mongoose.connect(process.env.MONGODB_URI);
  let inserted = 0;
  for (const product of products) {
    const update = { $setOnInsert: product };
    // Repair the previously mismatched kettle photo on existing demo catalogue rows
    // without overwriting any other merchant/product fields.
    if (product.title === "Stainless Steel Kitchen Kettle") {
      update.$set = { image: product.image };
    }
    const result = await Product.updateOne(
      { title: product.title, listingType: "affiliate" },
      update,
      { upsert: true }
    );
    if (result.upsertedCount) inserted += 1;
  }
  console.log(`Affiliate catalogue ready. Inserted ${inserted} products; existing matching products were not overwritten.`);
  await mongoose.disconnect();
}
seed().catch(async (error) => {
  console.error("Affiliate catalogue seed failed:", error.message);
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
