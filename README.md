# WatchGrid – Movie & Anime Discovery Platform

WatchGrid is a full-stack web application for discovering movies and anime, with separate browsing modes tailored to each category. Users can search, explore detailed content pages, and maintain personal watchlists with notes.

## Features

- **Dual Browsing Modes** – Separate experiences for movies and anime, each with content tailored to the category.
- **Search Functionality** – Quickly find titles across both modes.
- **Detailed Content Pages** – View ratings, cast information, and other details for each title.
- **Watchlist** – Save movies/anime to a personal watchlist and add notes, with separate collections maintained per mode.
- **Reviews & Ratings** – Users can add their own reviews and ratings for movies and anime.
- **User Authentication** – Secure sign-up/login and protected routes using JWT-based authentication.

## Tech Stack

**Frontend**
- React.js
- Context API (for global state management)

**Backend**
- Node.js
- Express.js
- REST APIs

**Database**
- PostgreSQL

**Authentication**
- JWT (JSON Web Tokens)

## Project Structure

```
watchgrid/
├── client/          # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── App.js
│   └── package.json
├── server/           # Node/Express backend
│   ├── routes/
│   ├── controllers/
│   ├── models/
│   ├── middleware/
│   └── server.js
└── README.md
```

## Getting Started

### Prerequisites
- Node.js and npm installed
- PostgreSQL installed and running

### Installation

1. Clone the repository
   ```bash
   git clone https://github.com/yourusername/watchgrid.git
   cd watchgrid
   ```

2. Install backend dependencies
   ```bash
   cd server
   npm install
   ```

3. Install frontend dependencies
   ```bash
   cd ../client
   npm install
   ```

4. Set up environment variables (create a `.env` file in the `server/` directory)
   ```
   PORT=5000
   DATABASE_URL=your_postgresql_connection_string
   JWT_SECRET=your_jwt_secret
   ```

5. Run the backend server
   ```bash
   cd ../server
   npm start
   ```

6. Run the frontend
   ```bash
   cd ../client
   npm start
   ```

## Usage

- Sign up or log in to access personalized features.
- Browse movies or anime using the mode toggle.
- Search for specific titles.
- View detailed pages with ratings and cast info.
- Add titles to your watchlist and attach personal notes.

## Future Improvements

- Add recommendation system based on watchlist history
- Add filtering by genre, year, and rating

## License

This project is for educational purposes.

## Author

**Krittika Agrawal**

