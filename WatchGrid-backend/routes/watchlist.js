const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  addToWatchlist,
  getWatchlist,
  removeFromWatchlist,
  updateNote, // ← new
} = require("../controllers/watchlistController");

// All routes protected
router.post("/", protect, addToWatchlist);
router.get("/", protect, getWatchlist);
router.delete("/:movieId", protect, removeFromWatchlist);
router.put("/:movieId/note", protect, updateNote); // ← new

module.exports = router;