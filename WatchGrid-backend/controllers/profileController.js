const db = require("../db");
const bcrypt = require("bcrypt");

// ─── GET PROFILE ──────────────────────────────────────
const getProfile = async (req, res) => {
  const user_id = req.user.userId;

  try {
    const result = await db.query(
      "SELECT id, name, email, profile_pic FROM users WHERE id = $1",
      [user_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "Profile fetched!",
      user: result.rows[0],
    });

  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ─── UPDATE PROFILE ───────────────────────────────────
const updateProfile = async (req, res) => {
  const user_id = req.user.userId;
  const { name, password } = req.body;

  try {
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      await db.query(
        "UPDATE users SET password = $1 WHERE id = $2",
        [hashedPassword, user_id]
      );
    }

    if (name) {
      await db.query(
        "UPDATE users SET name = $1 WHERE id = $2",
        [name, user_id]
      );
    }

    const result = await db.query(
      "SELECT id, name, email, profile_pic FROM users WHERE id = $1",
      [user_id]
    );

    res.status(200).json({
      message: "Profile updated successfully!",
      user: result.rows[0],
    });

  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ─── UPLOAD PROFILE PICTURE ───────────────────────────
const uploadProfilePic = async (req, res) => {
  const user_id = req.user.userId;

  try {
    // multer saves file and gives us req.file
    if (!req.file) {
      return res.status(400).json({ message: "No image uploaded" });
    }

    // Save file path to database
    const filePath = `uploads/${req.file.filename}`;

    await db.query(
      "UPDATE users SET profile_pic = $1 WHERE id = $2",
      [filePath, user_id]
    );

    res.status(200).json({
      message: "Profile picture updated!",
      profile_pic: filePath,
    });

  } catch (error) {
    console.error("Upload pic error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { getProfile, updateProfile, uploadProfilePic };
