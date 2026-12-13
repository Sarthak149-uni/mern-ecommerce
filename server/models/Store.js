const mongoose = require("mongoose");

const StoreSchema = new mongoose.Schema({
  ownerUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  slug: { type: String, required: true, lowercase: true, trim: true, unique: true, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ },
  description: { type: String, trim: true, maxlength: 500 },
  logo: { type: String, trim: true, default: "" },
  theme: {
    primaryColor: { type: String, default: "#111827" },
    accentColor: { type: String, default: "#2563eb" },
  },
  affiliateMode: { type: String, enum: ["owner", "platform", "hybrid"], default: "owner", index: true },
  status: { type: String, enum: ["draft", "active", "suspended"], default: "draft", index: true },
  customDomain: { type: String, lowercase: true, trim: true, default: "" },
}, { timestamps: true });

StoreSchema.index({ ownerUserId: 1, createdAt: -1 });

module.exports = mongoose.model("Store", StoreSchema);
