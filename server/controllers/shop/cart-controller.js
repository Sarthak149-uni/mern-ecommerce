const mongoose = require("mongoose");
const Cart = require("../../models/Cart");
const Product = require("../../models/Product");

const ownedUserId = (req) => req.user.id;
const validId = (id) => mongoose.Types.ObjectId.isValid(id);

const addToCart = async (req, res) => {
  try {
    const userId = ownedUserId(req);
    const { productId, quantity } = req.body || {};
    const amount = Number(quantity);
    if (!validId(productId) || !Number.isInteger(amount) || amount < 1 || amount > 20) {
      return res.status(400).json({ success: false, message: "Select a valid product and quantity between 1 and 20." });
    }
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: "Product not found." });
    if (product.listingType === "affiliate") return res.status(400).json({ success: false, message: "Affiliate products are purchased on the merchant website and cannot be added to this cart." });

    let cart = await Cart.findOne({ userId });
    if (!cart) cart = new Cart({ userId, items: [] });

    const index = cart.items.findIndex((item) => item.productId.toString() === productId);
    const nextQuantity = index === -1 ? amount : cart.items[index].quantity + amount;
    if (nextQuantity > 20 || nextQuantity > product.totalStock) {
      return res.status(409).json({ success: false, message: "Requested quantity exceeds available stock." });
    }
    if (index === -1) cart.items.push({ productId, quantity: amount });
    else cart.items[index].quantity = nextQuantity;

    await cart.save();
    await cart.populate({ path: "items.productId", select: "image title price salePrice" });
    return res.status(200).json({ success: true, data: formatCart(cart) });
  } catch (error) {
    console.error("Add cart item error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to update cart." });
  }
};

function formatCart(cart) {
  return {
    ...cart.toObject(),
    items: cart.items.filter((entry) => entry.productId).map((entry) => ({
      productId: entry.productId._id,
      image: entry.productId.image,
      title: entry.productId.title,
      price: entry.productId.price,
      salePrice: entry.productId.salePrice,
      quantity: entry.quantity,
    })),
  };
}

const fetchCartItems = async (req, res) => {
  try {
    if (req.params.userId !== ownedUserId(req)) {
      return res.status(403).json({ success: false, message: "You cannot access another customer's cart." });
    }
    const cart = await Cart.findOne({ userId: ownedUserId(req) }).populate({
      path: "items.productId", select: "image title price salePrice",
    });
    if (!cart) return res.status(200).json({ success: true, data: { items: [] } });
    cart.items = cart.items.filter((entry) => entry.productId);
    return res.status(200).json({ success: true, data: formatCart(cart) });
  } catch (error) {
    console.error("Fetch cart error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to fetch cart." });
  }
};

const updateCartItemQty = async (req, res) => {
  try {
    const userId = ownedUserId(req);
    const { productId, quantity } = req.body || {};
    const amount = Number(quantity);
    if (!validId(productId) || !Number.isInteger(amount) || amount < 1 || amount > 20) {
      return res.status(400).json({ success: false, message: "Provide a valid product and quantity between 1 and 20." });
    }
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: "Product not found." });
    if (product.listingType === "affiliate") return res.status(400).json({ success: false, message: "Affiliate products are purchased on the merchant website and cannot be added to this cart." });
    if (amount > product.totalStock) return res.status(409).json({ success: false, message: "Requested quantity exceeds available stock." });

    const cart = await Cart.findOne({ userId });
    if (!cart) return res.status(404).json({ success: false, message: "Cart not found." });
    const item = cart.items.find((entry) => entry.productId.toString() === productId);
    if (!item) return res.status(404).json({ success: false, message: "Cart item not found." });
    item.quantity = amount;
    await cart.save();
    await cart.populate({ path: "items.productId", select: "image title price salePrice" });
    return res.status(200).json({ success: true, data: formatCart(cart) });
  } catch (error) {
    console.error("Update cart error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to update cart." });
  }
};

const deleteCartItem = async (req, res) => {
  try {
    if (req.params.userId !== ownedUserId(req)) {
      return res.status(403).json({ success: false, message: "You cannot modify another customer's cart." });
    }
    const { productId } = req.params;
    if (!validId(productId)) return res.status(400).json({ success: false, message: "Invalid product identifier." });
    const cart = await Cart.findOne({ userId: ownedUserId(req) });
    if (!cart) return res.status(404).json({ success: false, message: "Cart not found." });
    cart.items = cart.items.filter((entry) => entry.productId.toString() !== productId);
    await cart.save();
    await cart.populate({ path: "items.productId", select: "image title price salePrice" });
    return res.status(200).json({ success: true, data: formatCart(cart) });
  } catch (error) {
    console.error("Delete cart item error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to remove cart item." });
  }
};

module.exports = { addToCart, updateCartItemQty, deleteCartItem, fetchCartItems };