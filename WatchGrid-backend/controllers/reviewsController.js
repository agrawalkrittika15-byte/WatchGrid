const db = require("../db");

// ─── ADD REVIEW ───────────────────────────────────────
const addReview = async (req, res) => {
  const { movie_id, rating, review_text } = req.body;
  const user_id = req.user.userId;

  try {
    // Check if user already reviewed this movie
    const existing = await db.query(
      "SELECT * FROM reviews WHERE user_id = $1 AND movie_id = $2",
      [user_id, movie_id]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({ message: "You already reviewed this movie" });
    }

    // Validate rating
    if (!rating || rating < 1 || rating > 10) {
      return res.status(400).json({ message: "Rating must be between 1 and 10" });
    }

    // Insert review — review_text is optional, defaults to null
    const result = await db.query(
      "INSERT INTO reviews (user_id, movie_id, rating, review_text) VALUES ($1, $2, $3, $4) RETURNING *",
      [user_id, movie_id, rating, review_text || null]
    );

    res.status(201).json({
      message: "Review added successfully!",
      review: result.rows[0],
    });

  } catch (error) {
    console.error("Add review error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ─── GET REVIEWS FOR A MOVIE ──────────────────────────
const getReviews = async (req, res) => {
  const { movieId } = req.params;

  try {
    const result = await db.query(
      `SELECT reviews.*, users.name 
       FROM reviews 
       JOIN users ON reviews.user_id = users.id 
       WHERE reviews.movie_id = $1 
       ORDER BY reviews.created_at DESC`,
      [movieId]
    );

    res.status(200).json({
      message: "Reviews fetched!",
      reviews: result.rows,
    });

  } catch (error) {
    console.error("Get reviews error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ─── DELETE REVIEW ────────────────────────────────────
const deleteReview = async (req, res) => {
  const { id } = req.params;
  const user_id = req.user.userId;

  try {
    // Make sure user can only delete THEIR OWN review
    const result = await db.query(
      "DELETE FROM reviews WHERE id = $1 AND user_id = $2 RETURNING *",
      [id, user_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Review not found or not authorized" });
    }

    res.status(200).json({
      message: "Review deleted successfully!",
    });

  } catch (error) {
    console.error("Delete review error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { addReview, getReviews, deleteReview };