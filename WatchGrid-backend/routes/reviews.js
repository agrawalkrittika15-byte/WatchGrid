const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  addReview,
  getReviews,
  deleteReview,
} = require("../controllers/reviewsController");

// Public route — anyone can read reviews
router.get("/:movieId", getReviews);

// Protected routes — must be logged in
router.post("/", protect, addReview);
router.delete("/:id", protect, deleteReview);

module.exports = router;