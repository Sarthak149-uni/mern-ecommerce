const Order = require("../../models/Order");
const Product = require("../../models/Product");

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
  const allowedStatuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "payment_review"];
  const { orderStatus } = req.body || {};
  if (!allowedStatuses.includes(orderStatus)) {
    return res.status(400).json({ success: false, message: "Invalid order status." });
  }

  const session = await Order.startSession();
  try {
    let updatedOrder;
    await session.withTransaction(async () => {
      const order = await Order.findById(req.params.id).session(session);
      if (!order) {
        const error = new Error("Order not found.");
        error.statusCode = 404;
        throw error;
      }
      if (order.orderStatus === "cancelled" && orderStatus !== "cancelled") {
        const error = new Error("A cancelled order cannot be reopened.");
        error.statusCode = 409;
        throw error;
      }
      if (order.orderStatus === "delivered" && orderStatus !== "delivered") {
        const error = new Error("A delivered order cannot be moved to another status.");
        error.statusCode = 409;
        throw error;
      }

      if (orderStatus === "cancelled" && order.orderStatus !== "cancelled") {
        // COD stock is reserved at order creation; paid online orders reserve it at capture.
        if (order.paymentMethod === "cod" || order.paymentStatus === "paid") {
          for (const item of order.cartItems) {
            const restored = await Product.updateOne(
              { _id: item.productId },
              { $inc: { totalStock: item.quantity } },
              { session }
            );
            if (restored.matchedCount !== 1) {
              throw new Error("Unable to restore inventory for this cancelled order.");
            }
          }
        }
        if (order.paymentStatus === "pending") order.paymentStatus = "cancelled";
      }

      if (order.paymentMethod === "cod" && orderStatus === "delivered") {
        order.paymentStatus = "paid";
      }
      order.orderStatus = orderStatus;
      order.orderUpdateDate = new Date();
      await order.save({ session });
      updatedOrder = order;
    });

    return res.status(200).json({
      success: true,
      message: "Order status updated.",
      data: updatedOrder,
    });
  } catch (error) {
    console.error("Update order status error:", error.message);
    const status = error.statusCode || 409;
    return res.status(status).json({
      success: false,
      message: status === 500 ? "Unable to update order status." : error.message,
    });
  } finally {
    await session.endSession();
  }
};

module.exports = { getAllOrdersOfAllUsers, getOrderDetailsForAdmin, updateOrderStatus };
