const { imageUploadUtil } = require("../../helpers/cloudinary");
const uploadPaymentProof = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "Choose a payment screenshot." });
    const dataUri = "data:" + req.file.mimetype + ";base64," + Buffer.from(req.file.buffer).toString("base64");
    const result = await imageUploadUtil(dataUri);
    return res.status(200).json({ success: true, data: { url: result.secure_url } });
  } catch (error) {
    console.error("Payment proof upload error:", error.message);
    return res.status(503).json({ success: false, message: error.message.includes("not configured") ? error.message : "Payment proof upload failed." });
  }
};
module.exports = { uploadPaymentProof };
