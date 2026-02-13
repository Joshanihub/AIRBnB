const logger = require("../utils/logger");

/**
 * Handle File Upload
 * Returns the local URL for the uploaded file
 */
exports.uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // In production, this would be an S3 or Cloudinary URL
    // For now, we return the local path that will be served statically
    const baseUrl = process.env.APP_URL || `http://localhost:${process.env.PORT || 5000}`;
    const fileUrl = `${baseUrl}/uploads/stays/${req.file.filename}`;

    res.status(201).json({
      success: true,
      data: {
        url: fileUrl,
        filename: req.file.filename,
        mimetype: req.file.mimetype,
        size: req.file.size
      }
    });
  } catch (error) {
    logger.error(`Upload Controller Error: ${error.message}`);
    res.status(500).json({ message: "Internal server error during upload" });
  }
};
