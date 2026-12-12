const mongoose = require("mongoose");

const AddressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  address: { type: String, required: true, trim: true, maxlength: 300 },
  city: { type: String, required: true, trim: true, maxlength: 100 },
  pincode: { type: String, required: true, trim: true, maxlength: 10 },
  phone: { type: String, required: true, trim: true, maxlength: 20 },
  notes: { type: String, trim: true, maxlength: 500, default: "" },
}, { timestamps: true });

module.exports = mongoose.model("Address", AddressSchema);