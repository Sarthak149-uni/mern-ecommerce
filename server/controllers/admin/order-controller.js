const Order = require("../../models/Order");

const getAllOrdersOfAllUsers = async (_req, res) => {
  try {
    const orders = await Order.find({}).sort({ orderDate: -1 });
    return res.status(200).json({ success: true, data: orders });
  } catch (error) {
    console.error("Admin orders error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to fetch orders." });
  }
};

const getOrderDetailsForAdmin = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: "Order not found." });
    return res.status(200).json({ success: true, data: order });
  } catch (error) {
    console.error("Admin order details error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to fetch order details." });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const allowedStatuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "payment_review"];
    const { orderStatus } = req.body || {};
    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({ success: false, message: "Invalid order status." });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { $set: { orderStatus, orderUpdateDate: new Date() } },
      { new: true, runValidators: true }
    );
    if (!order) return res.status(404).json({ success: false, message: "Order not found." });
    return res.status(200).json({ success: true, message: "Order status updated.", data: order });
  } catch (error) {
    console.error("Update order status error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to update order status." });
  }
};

module.exports = { getAllOrdersOfAllUsers, getOrderDetailsForAdmin, updateOrderStatus };