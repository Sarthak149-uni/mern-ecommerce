const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  cartId: { type: String, required: true },
  cartItems: [{
    productId: { type: String, required: true },
    title: { type: String, required: true },
    image: String,
    price: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
  }],
  addressInfo: {
    addressId: String,
    address: String,
    city: String,
    pincode: String,
    phone: String,
    notes: String,
  },
  orderStatus: { type: String, default: "pending" },
  paymentMethod: { type: String, required: true },
  paymentStatus: { type: String, default: "pending" },
  totalAmount: { type: Number, required: true, min: 0 },
  orderDate: { type: Date, default: Date.now },
  orderUpdateDate: { type: Date, default: Date.now },
  paymentId: { type: String, index: true },
  payerId: String,
}, { timestamps: true });

module.exports = mongoose.model("Order", OrderSchema);