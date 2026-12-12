const cloudinary = require("cloudinary").v2;
const multer = require("multer");

const cloudinaryConfigured = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

if (cloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(_req, file, callback) {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.mimetype)) {
      return callback(new Error("Only JPEG, PNG and WebP images are allowed"));
    }
    callback(null, true);
  },
});

async function imageUploadUtil(file) {
  if (!cloudinaryConfigured) {
    throw new Error("Cloudinary is not configured. Set the CLOUDINARY environment variables.");
  }
  return cloudinary.uploader.upload(file, { resource_type: "image" });
}

module.exports = { upload, imageUploadUtil };