const express = require("express");
const router = express.Router();
const {
  getTrending,
  getTrendingTV,
  getHiddenGems,
  getHiddenGemsTV,
  searchMovies,
  searchTV,
  getMovieDetails,
  getTVDetails,
  getByGenre,
  getAnimeByGenre,
  getByActor,
  searchActor,
  getAllGenres,
  getPopularActors,
  getAnimeTrending,
  getAnimeMovies,
  getAnimeHiddenGems,
  getAnimeStudios,
  getAnimeByStudio,
  searchAnime,
} = require("../controllers/movieController");

router.get("/trending", getTrending);
router.get("/trending-tv", getTrendingTV);
router.get("/hidden-gems", getHiddenGems);
router.get("/hidden-gems-tv", getHiddenGemsTV);
router.get("/search", searchMovies);
router.get("/search-tv", searchTV);
router.get("/details/:movieId", getMovieDetails);
router.get("/tv/:tvId", getTVDetails);
router.get("/genre/:genreId", getByGenre);
router.get("/anime/genre/:genreId", getAnimeByGenre);
router.get("/actor/:actorId", getByActor);
router.get("/search-actor", searchActor);
router.get("/genres", getAllGenres);
router.get("/popular-actors", getPopularActors);
router.get("/anime/trending", getAnimeTrending);
router.get("/anime/movies", getAnimeMovies);
router.get("/anime/hidden-gems", getAnimeHiddenGems);
router.get("/anime/studios", getAnimeStudios);
router.get("/anime/studio/:studioId", getAnimeByStudio);
router.get("/anime/search", searchAnime);

module.exports = router;