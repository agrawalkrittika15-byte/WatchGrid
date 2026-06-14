const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");
const {
  getProfile,
  updateProfile,
  uploadProfilePic,
} = require("../controllers/profileController");

// Get profile
router.get("/", protect, getProfile);

// Update name/password
router.put("/", protect, updateProfile);

// Upload profile picture
router.post("/upload-pic", protect, upload.single("profile_pic"), uploadProfilePic);

module.exports = router;