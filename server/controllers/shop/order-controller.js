const paypal = require("../../helpers/paypal");
const Order = require("../../models/Order");
const Cart = require("../../models/Cart");
const Address = require("../../models/Address");
const Product = require("../../models/Product");

const getConfiguredUrls = () => ({
  return_url: process.env.PAYPAL_RETURN_URL || "http://localhost:5173/shop/paypal-return",
  cancel_url: process.env.PAYPAL_CANCEL_URL || "http://localhost:5173/shop/paypal-cancel",
});

const createOrder = async (req, res) => {
  try {
    const { addressInfo, cartId, paymentMethod = "paypal" } = req.body || {};
    if (!["paypal", "cod"].includes(paymentMethod)) {
      return res.status(400).json({ success: false, message: "Choose a supported payment method." });
    }
    if (paymentMethod === "paypal" && !paypal.isConfigured) {
      return res.status(503).json({ success: false, message: "Online payment is not configured. Choose Cash on Delivery." });
    }
    const userId = req.user.id;

    if (!cartId || !addressInfo || !addressInfo.addressId) {
      return res.status(400).json({ success: false, message: "A cart and saved delivery address are required." });
    }

    const [cart, address] = await Promise.all([
      Cart.findOne({ _id: cartId, userId }).populate("items.productId"),
      Address.findOne({ _id: addressInfo.addressId, userId }),
    ]);

    if (!cart || !cart.items.length) {
      return res.status(404).json({ success: false, message: "Your cart is empty or could not be found." });
    }
    if (!address) {
      return res.status(404).json({ success: false, message: "Delivery address not found." });
    }

    const cartItems = [];
    let totalAmount = 0;
    for (const entry of cart.items) {
      const product = entry.productId;
      const quantity = Number(entry.quantity);
      if (!product || !Number.isInteger(quantity) || quantity < 1 || product.totalStock < quantity) {
        return res.status(409).json({ success: false, message: "One or more items are unavailable or out of stock." });
      }
      const unitPrice = Number(product.salePrice) > 0 ? Number(product.salePrice) : Number(product.price);
      if (!Number.isFinite(unitPrice) || unitPrice < 0) {
        return res.status(400).json({ success: false, message: "A product has an invalid price." });
      }
      totalAmount += unitPrice * quantity;
      cartItems.push({
        productId: product._id.toString(),
        title: product.title,
        image: product.image,
        price: unitPrice.toFixed(2),
        quantity,
      });
    }

    totalAmount = Number(totalAmount.toFixed(2));
    const addressSnapshot = {
      addressId: address._id.toString(),
      address: address.address,
      city: address.city,
      pincode: address.pincode,
      phone: address.phone,
      notes: addressInfo.notes || address.notes || "",
    };

    if (paymentMethod === "cod") {
      const session = await Product.startSession();
      try {
        let createdOrder;
        await session.withTransaction(async () => {
          for (const item of cartItems) {
            const stockUpdate = await Product.updateOne(
              { _id: item.productId, totalStock: { $gte: item.quantity } },
              { $inc: { totalStock: -item.quantity } },
              { session }
            );
            if (stockUpdate.modifiedCount !== 1) {
              throw new Error("Insufficient stock. Please refresh your cart.");
            }
          }

          const [order] = await Order.create([{
            userId,
            cartId: cart._id.toString(),
            cartItems,
            addressInfo: addressSnapshot,
            orderStatus: "confirmed",
            paymentMethod: "cod",
            paymentStatus: "pending",
            totalAmount,
            orderDate: new Date(),
            orderUpdateDate: new Date(),
          }], { session });
          createdOrder = order;
          await Cart.deleteOne({ _id: cart._id, userId }, { session });
        });

        return res.status(201).json({
          success: true,
          message: "Cash on Delivery order placed successfully.",
          data: createdOrder,
        });
      } catch (codError) {
        console.error("COD order transaction error:", codError.message);
        return res.status(409).json({
          success: false,
          message: codError.message.includes("Insufficient stock")
            ? codError.message
            : "Unable to place your order. Please try again.",
        });
      } finally {
        await session.endSession();
      }
    }

    const paymentJson = {
      intent: "sale",
      payer: { payment_method: "paypal" },
      redirect_urls: getConfiguredUrls(),
      transactions: [{
        item_list: {
          items: cartItems.map((item) => ({
            name: item.title,
            sku: item.productId,
            price: item.price,
            currency: "USD",
            quantity: item.quantity,
          })),
        },
        amount: { currency: "USD", total: totalAmount.toFixed(2) },
        description: "MERN E-Commerce order",
      }],
    };

    paypal.payment.create(paymentJson, async (error, paymentInfo) => {
      if (error) {
        console.error("PayPal create payment error:", error.response || error.message);
        return res.status(502).json({ success: false, message: "Unable to initiate PayPal payment." });
      }

      try {
        const approvalLink = paymentInfo.links && paymentInfo.links.find((link) => link.rel === "approval_url");
        if (!paymentInfo.id || !approvalLink) {
          return res.status(502).json({ success: false, message: "PayPal did not return an approval link." });
        }

        const order = await Order.create({
          userId,
          cartId: cart._id.toString(),
          cartItems,
          addressInfo: addressSnapshot,
          orderStatus: "pending",
          paymentMethod: "paypal",
          paymentStatus: "pending",
          totalAmount,
          orderDate: new Date(),
          orderUpdateDate: new Date(),
          paymentId: paymentInfo.id,
        });

        return res.status(201).json({
          success: true,
          approvalURL: approvalLink.href,
          orderId: order._id,
        });
      } catch (saveError) {
        console.error("Order save error:", saveError.message);
        return res.status(500).json({ success: false, message: "Unable to save the order." });
      }
    });
  } catch (error) {
    console.error("Create order error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to create the order." });
  }
};

const capturePayment = async (req, res) => {
  const { paymentId, payerId, orderId } = req.body || {};
  const userId = req.user.id;

  if (!paymentId || !payerId || !orderId) {
    return res.status(400).json({ success: false, message: "Payment, payer and order identifiers are required." });
  }
  if (!paypal.isConfigured) {
    return res.status(503).json({ success: false, message: "PayPal is not configured." });
  }

  try {
    const order = await Order.findOne({ _id: orderId, userId });
    if (!order) return res.status(404).json({ success: false, message: "Order not found." });

    // Idempotent response: a repeated callback must never deduct stock twice.
    if (order.paymentStatus === "paid") {
      return res.status(200).json({ success: true, message: "Payment was already confirmed.", data: order });
    }
    if (order.paymentStatus === "processing") {
      return res.status(409).json({ success: false, message: "Payment confirmation is already being processed. Refresh your orders in a moment." });
    }
    if (order.paymentStatus !== "pending") {
      return res.status(409).json({ success: false, message: "This order is not eligible for payment confirmation. Contact support if PayPal has charged you." });
    }
    if (order.paymentId !== paymentId) {
      return res.status(400).json({ success: false, message: "Payment does not match this order." });
    }

    paypal.payment.execute(paymentId, { payer_id: payerId }, async (paymentError, paymentInfo) => {
      if (paymentError) {
        console.error("PayPal execute error:", paymentError.response || paymentError.message);
        return res.status(502).json({ success: false, message: "PayPal could not confirm the payment." });
      }

      try {
        const transaction = paymentInfo.transactions && paymentInfo.transactions[0];
        const paidAmount = transaction && transaction.amount;
        const paidPayerId = paymentInfo.payer && paymentInfo.payer.payer_info && paymentInfo.payer.payer_info.payer_id;
        const paymentSucceeded = paymentInfo.state === "approved";
        const amountMatches = paidAmount &&
          paidAmount.currency === "USD" &&
          Number(paidAmount.total).toFixed(2) === Number(order.totalAmount).toFixed(2);

        if (!paymentSucceeded || !amountMatches || paidPayerId !== payerId) {
          return res.status(400).json({ success: false, message: "PayPal payment details could not be verified." });
        }

        // Atomic conditional update prevents two concurrent callbacks from confirming twice.
        const claimedOrder = await Order.findOneAndUpdate(
          { _id: order._id, userId, paymentStatus: "pending" },
          { $set: { paymentStatus: "processing", payerId, orderUpdateDate: new Date() } },
          { new: true }
        );
        if (!claimedOrder) {
          const latestOrder = await Order.findById(order._id);
          if (latestOrder?.paymentStatus === "paid") {
            return res.status(200).json({ success: true, message: "Payment was already confirmed.", data: latestOrder });
          }
          if (latestOrder?.paymentStatus === "processing") {
            return res.status(409).json({ success: false, message: "Payment confirmation is already being processed. Refresh your orders in a moment." });
          }
          return res.status(409).json({ success: false, message: "This order is not eligible for payment confirmation. Contact support if PayPal has charged you." });
        }

        const session = await Product.startSession();
        try {
          await session.withTransaction(async () => {
            for (const item of claimedOrder.cartItems) {
              const stockUpdate = await Product.updateOne(
                { _id: item.productId, totalStock: { $gte: item.quantity } },
                { $inc: { totalStock: -item.quantity } },
                { session }
              );
              if (stockUpdate.modifiedCount !== 1) {
                throw new Error("Insufficient stock while confirming payment.");
              }
            }

            await Order.updateOne(
              { _id: claimedOrder._id },
              { $set: { paymentStatus: "paid", orderStatus: "confirmed", payerId, orderUpdateDate: new Date() } },
              { session }
            );
          });
        } catch (transactionError) {
          await Order.updateOne(
            { _id: claimedOrder._id, paymentStatus: "processing" },
            { $set: { paymentStatus: "failed", orderStatus: "payment_review", orderUpdateDate: new Date() } }
          );
          console.error("Inventory transaction failed:", transactionError.message);
          return res.status(409).json({ success: false, message: "Payment was received but stock could not be reserved. Contact support before retrying." });
        } finally {
          await session.endSession();
        }

        await Cart.findOneAndDelete({ _id: claimedOrder.cartId, userId });
        const confirmedOrder = await Order.findById(claimedOrder._id);
        return res.status(200).json({ success: true, message: "Payment confirmed and order created.", data: confirmedOrder });
      } catch (processingError) {
        console.error("Payment processing error:", processingError.message);
        return res.status(500).json({ success: false, message: "Unable to complete order processing." });
      }
    });
  } catch (error) {
    console.error("Capture payment error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to capture payment." });
  }
};

const getAllOrdersByUser = async (req, res) => {
  try {
    const userId = req.user.id;
    const orders = await Order.find({ userId }).sort({ orderDate: -1 });
    return res.status(200).json({ success: true, data: orders });
  } catch (error) {
    console.error("Get user orders error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to fetch orders." });
  }
};

const getOrderDetails = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, userId: req.user.id });
    if (!order) return res.status(404).json({ success: false, message: "Order not found." });
    return res.status(200).json({ success: true, data: order });
  } catch (error) {
    console.error("Get order details error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to fetch order details." });
  }
};

module.exports = { createOrder, capturePayment, getAllOrdersByUser, getOrderDetails };