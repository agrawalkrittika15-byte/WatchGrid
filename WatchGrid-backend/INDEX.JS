require("dotenv").config(); // ← must be first!
const express = require("express");
const cors = require("cors");

const pool = require("./db");
const authRoutes = require("./routes/auth");
const watchlistRoutes = require("./routes/watchlist");
const reviewsRoutes = require("./routes/reviews");
const profileRoutes = require("./routes/profile");
const movieRoutes = require("./routes/movies");

const app = express();

// ─── MIDDLEWARE ───────────────────────────────────────
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// ─── ROUTES ───────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/watchlist", watchlistRoutes);
app.use("/api/reviews", reviewsRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/movies", movieRoutes); // ← now in right place

// ─── TEST ROUTES ──────────────────────────────────────
app.get("/", (req, res) => {
  res.send("API working 🚀");
});

app.get("/db-test", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("DB error");
  }
});

// ─── START SERVER ─────────────────────────────────────
app.listen(process.env.PORT || 5000, () => {
  console.log(`Server running on port ${process.env.PORT || 5000}`);
});