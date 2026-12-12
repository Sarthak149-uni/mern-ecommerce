const Feature = require("../../models/Feature");

const addFeatureImage = async (req, res) => {
  try {
    const image = typeof req.body?.image === "string" ? req.body.image.trim() : "";
    if (!image || image.length > 2048 || !/^https:\/\//i.test(image)) {
      return res.status(400).json({ success: false, message: "A valid HTTPS image URL is required." });
    }

    const featureImage = await Feature.create({ image });
    return res.status(201).json({ success: true, data: featureImage });
  } catch (error) {
    console.error("Add feature image error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to save feature image." });
  }
};

const getFeatureImages = async (_req, res) => {
  try {
    const images = await Feature.find({}).sort({ createdAt: -1 }).lean();
    return res.status(200).json({ success: true, data: images });
  } catch (error) {
    console.error("Get feature images error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to fetch feature images." });
  }
};

module.exports = { addFeatureImage, getFeatureImages };
