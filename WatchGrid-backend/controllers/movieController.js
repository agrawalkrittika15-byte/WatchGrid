const dns = require("dns");
dns.setDefaultResultOrder("ipv4first"); // Fix IPv6 connectivity timeouts to TMDB


const https = require("https");
const ipv4Agent = new https.Agent({ family: 4 }); // Force IPv4 connections


const axios = require("axios");
const API_KEY = process.env.TMDB_API_KEY;
const TMDB = "https://api.themoviedb.org/3";


// ─── CACHE ────────────────────────────────────────────
const cache = {};
const CACHE_TIME = 10 * 60 * 1000; // 10 minutes


const getCached = async (key, fetchFn) => {
  const now = Date.now();
  if (cache[key] && now - cache[key].time < CACHE_TIME) {
    return cache[key].data;
  }
  const data = await fetchFn();
  cache[key] = { data, time: now };
  return data;
};


// ─── SAFE FETCH — retries 2 times with 8s timeout + 1s delay ─────────────────────
const safeFetch = async (url, retries = 2) => {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await axios.get(url, { timeout: 8000, httpsAgent: ipv4Agent });
      if (res.data) return res;
    } catch (err) {
      console.log('safeFetch error:', err.response?.status, err.response?.data || err.message);
      if (i < retries - 1) {
        await new Promise(r => setTimeout(r, 1000));
      }
    }
  }
  throw new Error('Failed after retries');
};


// ─── TRENDING MOVIES ──────────────────────────────────
const getTrending = async (req, res) => {
  console.time('TRENDING');
  try {
    const data = await getCached('trending', async () => {
      const r = await safeFetch(`${TMDB}/trending/movie/week?api_key=${API_KEY}`);
      return r.data.results;
    });
    res.json(data);
  } catch (err) {
    console.error("Trending error:", err.message);
    res.status(500).json({ message: err.message });
  } finally {
    console.timeEnd('TRENDING');
  }
};


// ─── TRENDING TV ──────────────────────────────────────
const getTrendingTV = async (req, res) => {
  console.time('TRENDING TV');
  try {
    const data = await getCached('trending-tv', async () => {
      const r = await safeFetch(
        `${TMDB}/discover/tv?api_key=${API_KEY}&sort_by=popularity.desc&without_original_language=ja`
      );
      return r.data.results.map(s => ({ ...s, title: s.name }));
    });
    res.json(data);
  } catch (err) {
    console.error("Trending TV error:", err.message);
    res.status(500).json({ message: err.message });
  } finally {
    console.timeEnd('TRENDING TV');
  }
};


// ─── HIDDEN GEMS MOVIES ───────────────────────────────
const getHiddenGems = async (req, res) => {
  console.time('HIDDEN GEMS');
  try {
    const data = await getCached('hidden-gems', async () => {
      const r = await safeFetch(
        `${TMDB}/discover/movie?api_key=${API_KEY}&vote_average.gte=7&vote_count.gte=500&popularity.lte=50&sort_by=vote_average.desc&page=1`
      );
      return r.data.results;
    });
    res.json(data);
  } catch (err) {
    console.error("Hidden gems error:", err.message);
    res.status(500).json({ message: err.message });
  } finally {
    console.timeEnd('HIDDEN GEMS');
  }
};


// ─── HIDDEN GEMS TV ───────────────────────────────────
const getHiddenGemsTV = async (req, res) => {
  console.time('HIDDEN GEMS TV');
  try {
    const data = await getCached('hidden-gems-tv', async () => {
      const r = await safeFetch(
        `${TMDB}/discover/tv?api_key=${API_KEY}&vote_average.gte=7&vote_count.gte=500&popularity.lte=50&sort_by=vote_average.desc&without_original_language=ja`
      );
      return r.data.results.map(s => ({ ...s, title: s.name }));
    });
    res.json(data);
  } catch (err) {
    console.error("Hidden gems TV error:", err.message);
    res.status(500).json({ message: err.message });
  } finally {
    console.timeEnd('HIDDEN GEMS TV');
  }
};


// ─── SEARCH MOVIES ────────────────────────────────────
const searchMovies = async (req, res) => {
  const { query } = req.query;
  try {
    const r = await safeFetch(
      `${TMDB}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}`
    );
    res.json(r.data.results);
  } catch (err) {
    console.error("Search error:", err.message);
    res.status(500).json({ message: err.message });
  }
};


// ─── SEARCH TV ────────────────────────────────────────
const searchTV = async (req, res) => {
  const { query } = req.query;
  try {
    const r = await safeFetch(
      `${TMDB}/search/tv?api_key=${API_KEY}&query=${encodeURIComponent(query)}`
    );
    res.json(r.data.results);
  } catch (err) {
    console.error("Search TV error:", err.message);
    res.status(500).json({ message: err.message });
  }
};


// ─── MOVIE DETAILS ────────────────────────────────────
const getMovieDetails = async (req, res) => {
  const { movieId } = req.params;
  try {
    const data = await getCached(`movie-${movieId}`, async () => {
      const [details, credits, videos] = await Promise.all([
        safeFetch(`${TMDB}/movie/${movieId}?api_key=${API_KEY}`),
        safeFetch(`${TMDB}/movie/${movieId}/credits?api_key=${API_KEY}`),
        safeFetch(`${TMDB}/movie/${movieId}/videos?api_key=${API_KEY}`),
      ]);
      const trailer = videos.data.results.find(
        v => v.type === 'Trailer' && v.site === 'YouTube'
      );
      return {
        ...details.data,
        cast: credits.data.cast.slice(0, 8),
        trailer: trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : null,
      };
    });
    res.json(data);
  } catch (err) {
    console.error("Movie details error:", err.message);
    res.status(500).json({ message: err.message });
  }
};


// ─── TV DETAILS ───────────────────────────────────────
const getTVDetails = async (req, res) => {
  const { tvId } = req.params;
  try {
    const data = await getCached(`tv-${tvId}`, async () => {
      const [details, credits, videos] = await Promise.all([
        safeFetch(`${TMDB}/tv/${tvId}?api_key=${API_KEY}`),
        safeFetch(`${TMDB}/tv/${tvId}/credits?api_key=${API_KEY}`),
        safeFetch(`${TMDB}/tv/${tvId}/videos?api_key=${API_KEY}`),
      ]);
      const trailer = videos.data.results.find(
        v => v.type === 'Trailer' && v.site === 'YouTube'
      );
      return {
        ...details.data,
        title: details.data.name,
        cast: credits.data.cast.slice(0, 8),
        trailer: trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : null,
      };
    });
    res.json(data);
  } catch (err) {
    console.error("TV details error:", err.message);
    res.status(500).json({ message: err.message });
  }
};


// ─── BY GENRE ─────────────────────────────────────────
const getByGenre = async (req, res) => {
  const { genreId } = req.params;
  try {
    const data = await getCached(`genre-${genreId}`, async () => {
      const r = await safeFetch(
        `${TMDB}/discover/movie?api_key=${API_KEY}&with_genres=${genreId}&sort_by=popularity.desc`
      );
      return r.data.results;
    });
    res.json(data);
  } catch (err) {
    console.error("Genre error:", err.message);
    res.status(500).json({ message: err.message });
  }
};


// ─── ANIME BY GENRE ────────────────────────────────────
const getAnimeByGenre = async (req, res) => {
  const { genreId } = req.params;
  try {
    const data = await getCached(`anime-genre-${genreId}`, async () => {
      const r = await safeFetch(
        `${TMDB}/discover/tv?api_key=${API_KEY}&with_genres=16,${genreId}&with_original_language=ja&sort_by=popularity.desc`
      );
      return r.data.results.map(s => ({ ...s, title: s.name, mediaType: 'tv' }));
    });
    res.json(data);
  } catch (err) {
    console.error("Anime genre error:", err.message);
    res.status(500).json({ message: err.message });
  }
};


// ─── BY ACTOR ─────────────────────────────────────────
const getByActor = async (req, res) => {
  const { actorId } = req.params;
  try {
    const r = await safeFetch(
      `${TMDB}/discover/movie?api_key=${API_KEY}&with_cast=${actorId}&sort_by=popularity.desc`
    );
    res.json(r.data.results);
  } catch (err) {
    console.error("Actor error:", err.message);
    res.status(500).json({ message: err.message });
  }
};


// ─── SEARCH ACTOR ─────────────────────────────────────
const searchActor = async (req, res) => {
  const { query } = req.query;
  try {
    const r = await safeFetch(
      `${TMDB}/search/person?api_key=${API_KEY}&query=${encodeURIComponent(query)}`
    );
    res.json(r.data.results);
  } catch (err) {
    console.error("Actor search error:", err.message);
    res.status(500).json({ message: err.message });
  }
};


// ─── ALL GENRES ───────────────────────────────────────
const getAllGenres = async (req, res) => {
  try {
    const data = await getCached('all-genres', async () => {
      const r = await safeFetch(
        `${TMDB}/genre/movie/list?api_key=${API_KEY}&language=en-US`
      );
      return r.data.genres;
    });
    res.json(data);
  } catch (err) {
    console.error("Genres error:", err.message);
    res.status(500).json({ message: err.message });
  }
};


// ─── POPULAR ACTORS ───────────────────────────────────
const getPopularActors = async (req, res) => {
  try {
    const data = await getCached('popular-actors', async () => {
      const [p1, p2, p3] = await Promise.all([
        safeFetch(`${TMDB}/person/popular?api_key=${API_KEY}&page=1`),
        safeFetch(`${TMDB}/person/popular?api_key=${API_KEY}&page=2`),
        safeFetch(`${TMDB}/person/popular?api_key=${API_KEY}&page=3`),
      ]);
      return [
        ...p1.data.results,
        ...p2.data.results,
        ...p3.data.results,
      ]
        .filter(p => p.known_for_department === 'Acting')
        .map(p => ({ id: p.id, name: p.name }));
    });
    res.json(data);
  } catch (err) {
    console.error("Actors error:", err.message);
    res.status(500).json({ message: err.message });
  }
};


// ─── GET ANIME STUDIOS ────────────────────────────────
const getAnimeStudios = async (req, res) => {
  try {
    const data = await getCached('anime-studios', async () => {
      const companies = await safeFetch(
        `${TMDB}/search/company?api_key=${API_KEY}&query=anime`
      );
      return companies.data.results.slice(0, 30).map(c => ({
        id: c.id,
        name: c.name,
      }));
    });
    res.json(data);
  } catch (err) {
    console.error("Studios error:", err.message);
    res.status(500).json({ message: err.message });
  }
};


// ─── GET ANIME TRENDING ───────────────────────────────
const getAnimeTrending = async (req, res) => {
  try {
    const data = await getCached('anime-trending', async () => {
      const r = await safeFetch(
        `${TMDB}/discover/tv?api_key=${API_KEY}&with_genres=16&with_original_language=ja&sort_by=popularity.desc`
      );
      return r.data.results.map(s => ({ ...s, title: s.name, mediaType: 'tv' }));
    });
    res.json(data);
  } catch (err) {
    console.error("Anime trending error:", err.message);
    res.status(500).json({ message: err.message });
  }
};


// ─── GET ANIME MOVIES ─────────────────────────────────
const getAnimeMovies = async (req, res) => {
  try {
    const data = await getCached('anime-movies', async () => {
      const r = await safeFetch(
        `${TMDB}/discover/movie?api_key=${API_KEY}&with_genres=16&with_original_language=ja&sort_by=popularity.desc`
      );
      return r.data.results.map(m => ({ ...m, mediaType: 'movie' }));
    });
    res.json(data);
  } catch (err) {
    console.error("Anime movies error:", err.message);
    res.status(500).json({ message: err.message });
  }
};


// ─── GET ANIME HIDDEN GEMS ────────────────────────────
const getAnimeHiddenGems = async (req, res) => {
  try {
    const data = await getCached('anime-hidden-gems', async () => {
      const [tvRes, moviesRes] = await Promise.all([
        safeFetch(
          `${TMDB}/discover/tv?api_key=${API_KEY}&with_genres=16&with_original_language=ja&vote_average.gte=7.5&vote_count.gte=100&popularity.lte=50&sort_by=vote_average.desc`
        ),
        safeFetch(
          `${TMDB}/discover/movie?api_key=${API_KEY}&with_genres=16&with_original_language=ja&vote_average.gte=7.5&vote_count.gte=100&popularity.lte=50&sort_by=vote_average.desc`
        ),
      ]);
      return [
        ...tvRes.data.results.map(s => ({ ...s, title: s.name, isTV: true, mediaType: 'tv' })),
        ...moviesRes.data.results.map(m => ({ ...m, isTV: false, mediaType: 'movie' })),
      ].sort(() => Math.random() - 0.5);
    });
    res.json(data);
  } catch (err) {
    console.error("Anime hidden gems error:", err.message);
    res.status(500).json({ message: err.message });
  }
};


// ─── GET ANIME BY STUDIO ──────────────────────────────
const getAnimeByStudio = async (req, res) => {
  const { studioId } = req.params;
  try {
    const r = await safeFetch(
      `${TMDB}/discover/tv?api_key=${API_KEY}&with_companies=${studioId}&with_genres=16&with_original_language=ja&sort_by=popularity.desc`
    );
    res.json(r.data.results.map(s => ({ ...s, title: s.name, mediaType: 'tv' })));
  } catch (err) {
    console.error("Anime by studio error:", err.message);
    res.status(500).json({ message: err.message });
  }
};


// ─── SEARCH ANIME ─────────────────────────────────────
const searchAnime = async (req, res) => {
  const { query } = req.query;
  try {
    const [tvRes, moviesRes] = await Promise.all([
      safeFetch(`${TMDB}/search/tv?api_key=${API_KEY}&query=${encodeURIComponent(query)}&with_original_language=ja`),
      safeFetch(`${TMDB}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}&with_original_language=ja`),
    ]);
    const combined = [
      ...tvRes.data.results.map(s => ({ ...s, title: s.name, mediaType: 'tv' })),
      ...moviesRes.data.results.map(m => ({ ...m, mediaType: 'movie' })),
    ];
    res.json(combined);
  } catch (err) {
    console.error("Anime search error:", err.message);
    res.status(500).json({ message: err.message });
  }
};


module.exports = {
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
};


// ─── PRE-WARM CACHE ON SERVER START ──────────────────
// Commented out to prevent 10+ simultaneous TMDB requests on startup
// prewarmCache();


const prewarmCache = async () => {
  console.log('🔥 Pre-warming cache...');
  try {
    await Promise.allSettled([
      getCached('trending', async () => {
        const r = await safeFetch(`${TMDB}/trending/movie/week?api_key=${API_KEY}`);
        return r.data.results;
      }),
      getCached('trending-tv', async () => {
        const r = await safeFetch(
          `${TMDB}/discover/tv?api_key=${API_KEY}&sort_by=popularity.desc&without_original_language=ja`
        );
        return r.data.results.map(s => ({ ...s, title: s.name }));
      }),
      getCached('hidden-gems', async () => {
        const r = await safeFetch(
          `${TMDB}/discover/movie?api_key=${API_KEY}&vote_average.gte=7&vote_count.gte=500&popularity.lte=50&sort_by=vote_average.desc&page=1`
        );
        return r.data.results;
      }),
      getCached('hidden-gems-tv', async () => {
        const r = await safeFetch(
          `${TMDB}/discover/tv?api_key=${API_KEY}&vote_average.gte=7&vote_count.gte=500&popularity.lte=50&sort_by=vote_average.desc&without_original_language=ja`
        );
        return r.data.results.map(s => ({ ...s, title: s.name }));
      }),
      getCached('all-genres', async () => {
        const r = await safeFetch(`${TMDB}/genre/movie/list?api_key=${API_KEY}`);
        return r.data.genres;
      }),
      getCached('popular-actors', async () => {
        const [p1, p2, p3] = await Promise.all([
          safeFetch(`${TMDB}/person/popular?api_key=${API_KEY}&page=1`),
          safeFetch(`${TMDB}/person/popular?api_key=${API_KEY}&page=2`),
          safeFetch(`${TMDB}/person/popular?api_key=${API_KEY}&page=3`),
        ]);
        return [...p1.data.results, ...p2.data.results, ...p3.data.results]
          .filter(p => p.known_for_department === 'Acting')
          .map(p => ({ id: p.id, name: p.name }));
      }),
      getCached('anime-trending', async () => {
        const r = await safeFetch(
          `${TMDB}/discover/tv?api_key=${API_KEY}&with_genres=16&with_original_language=ja&sort_by=popularity.desc`
        );
        return r.data.results.map(s => ({ ...s, title: s.name, mediaType: 'tv' }));
      }),
      getCached('anime-movies', async () => {
        const r = await safeFetch(
          `${TMDB}/discover/movie?api_key=${API_KEY}&with_genres=16&with_original_language=ja&sort_by=popularity.desc`
        );
        return r.data.results.map(m => ({ ...m, mediaType: 'movie' }));
      }),
      getCached('anime-hidden-gems', async () => {
        const [tvRes, moviesRes] = await Promise.all([
          safeFetch(
            `${TMDB}/discover/tv?api_key=${API_KEY}&with_genres=16&with_original_language=ja&vote_average.gte=7.5&vote_count.gte=100&popularity.lte=50&sort_by=vote_average.desc`
          ),
          safeFetch(
            `${TMDB}/discover/movie?api_key=${API_KEY}&with_genres=16&with_original_language=ja&vote_average.gte=7.5&vote_count.gte=100&popularity.lte=50&sort_by=vote_average.desc`
          ),
        ]);
        return [
          ...tvRes.data.results.map(s => ({ ...s, title: s.name, isTV: true, mediaType: 'tv' })),
          ...moviesRes.data.results.map(m => ({ ...m, isTV: false, mediaType: 'movie' })),
        ].sort(() => Math.random() - 0.5);
      }),
      getCached('anime-studios', async () => {
        const companies = await safeFetch(
          `${TMDB}/search/company?api_key=${API_KEY}&query=anime`
        );
        return companies.data.results.slice(0, 30).map(c => ({
          id: c.id,
          name: c.name,
        }));
      }),
    ]);
    console.log('✅ Cache pre-warmed successfully!');
  } catch (err) {
    console.log('⚠️ Cache pre-warm failed:', err.message);
  }
};