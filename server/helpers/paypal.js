const paypal = require("paypal-rest-sdk");

const paypalConfigured = Boolean(
  process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET
);

if (paypalConfigured) {
  paypal.configure({
    mode: process.env.PAYPAL_MODE || "sandbox",
    client_id: process.env.PAYPAL_CLIENT_ID,
    client_secret: process.env.PAYPAL_CLIENT_SECRET,
  });
}

module.exports = paypal;
module.exports.isConfigured = paypalConfigured;