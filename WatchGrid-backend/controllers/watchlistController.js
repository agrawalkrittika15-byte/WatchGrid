const db = require("../db");


// ─── ADD MOVIE TO WATCHLIST ───────────────────────────
const addToWatchlist = async (req, res) => {
  const { movie_id, note, media_type, category } = req.body;
  const user_id = req.user.userId;


  // Validate category
  if (!category || (category !== 'anime' && category !== 'general')) {
    return res.status(400).json({ message: 'Category must be "anime" or "general"' });
  }


  try {
    const existing = await db.query(
      "SELECT * FROM watchlist WHERE user_id = $1 AND movie_id = $2 AND media_type = $3 AND category = $4",
      [user_id, movie_id, media_type || 'movie', category]
    );


    if (existing.rows.length > 0) {
      return res.status(400).json({ message: "Movie already in watchlist" });
    }


    const result = await db.query(
      "INSERT INTO watchlist (user_id, movie_id, note, media_type, category) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [user_id, movie_id, note || '', media_type || 'movie', category]
    );


    res.status(201).json({
      message: "Movie added to watchlist!",
      watchlist: result.rows[0],
    });


  } catch (error) {
    console.error("Add watchlist error:", error);
    res.status(500).json({ message: "Server error" });
  }
};


// ─── GET ALL WATCHLIST MOVIES ─────────────────────────
const getWatchlist = async (req, res) => {
  const user_id = req.user.userId;
  const category = req.query.category;


  try {
    let result;

    if (category === 'anime' || category === 'general') {
      result = await db.query(
        "SELECT * FROM watchlist WHERE user_id = $1 AND category = $2 ORDER BY id DESC",
        [user_id, category]
      );
    } else {
      result = await db.query(
        "SELECT * FROM watchlist WHERE user_id = $1 ORDER BY id DESC",
        [user_id]
      );
    }


    res.status(200).json({
      message: "Watchlist fetched!",
      watchlist: result.rows,
    });


  } catch (error) {
    console.error("Get watchlist error:", error);
    res.status(500).json({ message: "Server error" });
  }
};


// ─── REMOVE MOVIE FROM WATCHLIST ──────────────────────
const removeFromWatchlist = async (req, res) => {
  const { movieId } = req.params;
  const user_id = req.user.userId;
  const media_type = req.query.media_type || 'movie';
  const category = req.query.category;


  try {
    let result;

    if (category === 'anime' || category === 'general') {
      result = await db.query(
        "DELETE FROM watchlist WHERE user_id = $1 AND movie_id = $2 AND media_type = $3 AND category = $4 RETURNING *",
        [user_id, movieId, media_type, category]
      );
    } else {
      result = await db.query(
        "DELETE FROM watchlist WHERE user_id = $1 AND movie_id = $2 AND media_type = $3 RETURNING *",
        [user_id, movieId, media_type]
      );
    }


    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Movie not found in watchlist" });
    }


    res.status(200).json({
      message: "Movie removed from watchlist!"
    });


  } catch (error) {
    console.error("Remove watchlist error:", error);
    res.status(500).json({ message: "Server error" });
  }
};


// ─── UPDATE NOTE ──────────────────────────────────────
const updateNote = async (req, res) => {
  const { movieId } = req.params;
  const { note, category } = req.body;
  const user_id = req.user.userId;
  const media_type = req.query.media_type || 'movie';


  try {
    let result;

    if (category === 'anime' || category === 'general') {
      result = await db.query(
        "UPDATE watchlist SET note = $1 WHERE user_id = $2 AND movie_id = $3 AND media_type = $4 AND category = $5 RETURNING *",
        [note, user_id, movieId, media_type, category]
      );
    } else {
      result = await db.query(
        "UPDATE watchlist SET note = $1 WHERE user_id = $2 AND movie_id = $3 AND media_type = $4 RETURNING *",
        [note, user_id, movieId, media_type]
      );
    }


    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Movie not found in watchlist" });
    }


    res.status(200).json({
      message: "Note updated!",
      watchlist: result.rows[0]
    });


  } catch (error) {
    console.error("Update note error:", error);
    res.status(500).json({ message: "Server error" });
  }
};


module.exports = { addToWatchlist, getWatchlist, removeFromWatchlist, updateNote };