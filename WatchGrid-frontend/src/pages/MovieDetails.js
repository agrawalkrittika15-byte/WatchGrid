import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useMode } from '../context/ModeContext';
import MovieCard from '../components/MovieCard';

const styles = {
  page: { padding: '40px', maxWidth: '1100px', margin: '0 auto' },
  topSection: { display: 'flex', gap: '40px', marginBottom: '50px', flexWrap: 'wrap' },
  poster: { width: '280px', borderRadius: '16px', flexShrink: 0, boxShadow: '0 0 30px rgba(168,85,247,0.2)' },
  info: { flex: 1 },
  title: { fontSize: '36px', fontWeight: '700', marginBottom: '12px', color: '#E4E4E7' },
  overview: { color: '#A1A1AA', fontSize: '15px', lineHeight: '1.8', marginBottom: '20px' },
  badge: {
    background: 'rgba(168,85,247,0.12)',
    border: '1px solid rgba(168,85,247,0.3)',
    color: '#A855F7',
    padding: '4px 14px',
    borderRadius: '20px',
    fontSize: '12px',
    display: 'inline-block',
    marginRight: '8px',
    marginBottom: '8px',
  },
  rating: { fontSize: '24px', fontWeight: '700', color: '#A855F7', marginBottom: '16px' },
  label: { fontSize: '11px', color: '#A1A1AA', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '8px' },
  value: { color: '#E4E4E7', fontSize: '14px', marginBottom: '20px', lineHeight: '1.6' },
  divider: { border: 'none', borderTop: '1px solid #2A2A35', margin: '30px 0' },
  trailerBtn: {
    background: 'transparent',
    border: '1px solid #A855F7',
    color: '#A855F7',
    borderRadius: '12px',
    padding: '10px 24px',
    fontFamily: 'Poppins, sans-serif',
    fontSize: '14px',
    cursor: 'pointer',
    transition: '0.2s',
    marginRight: '12px',
  },

  reviewCard: {
    background: '#18181B',
    border: '1px solid #2A2A35',
    borderRadius: '16px',
    padding: '20px',
    marginBottom: '16px',
  },
  reviewHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '10px',
    gap: '12px',
  },
  reviewHeaderLeft: { display: 'flex', flexDirection: 'column', gap: '2px' },
  reviewHeaderRight: { display: 'flex', alignItems: 'center', gap: '14px', flexShrink: 0 },
  reviewUser: { fontWeight: '600', color: '#E4E4E7', fontSize: '14px' },
  reviewText: { color: '#A1A1AA', fontSize: '14px', lineHeight: '1.7' },

  formCard: {
    background: '#18181B',
    border: '1px solid #2A2A35',
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '30px',
  },
  textarea: {
    width: '100%',
    background: '#0F0F14',
    border: '1px solid #2A2A35',
    borderRadius: '10px',
    padding: '12px 16px',
    color: '#E4E4E7',
    fontSize: '14px',
    fontFamily: 'Poppins, sans-serif',
    outline: 'none',
    marginBottom: '12px',
    resize: 'none',
    minHeight: '100px',
    transition: 'border-color 0.2s',
    boxSizing: 'border-box',
  },

  ratingRow: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' },
  ratingInput: {
    width: '72px',
    background: '#0F0F14',
    border: '1px solid #2A2A35',
    borderRadius: '10px',
    padding: '10px 12px',
    color: '#E4E4E7',
    fontSize: '22px',
    fontWeight: '700',
    fontFamily: 'Poppins, sans-serif',
    outline: 'none',
    textAlign: 'center',
    transition: 'border-color 0.2s, color 0.2s',
  },
  ratingOutOf: {
    fontSize: '15px',
    color: '#52525B',
    fontWeight: '600',
  },

  emptyReviews: {
    textAlign: 'center',
    padding: '40px',
    color: '#A1A1AA',
    background: '#18181B',
    borderRadius: '16px',
    border: '1px solid #2A2A35',
  },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: '20px' },

  communityPillEmpty: {
    display: 'inline-flex',
    alignItems: 'center',
    background: 'rgba(82,82,91,0.1)',
    border: '1px solid rgba(82,82,91,0.25)',
    borderRadius: '20px',
    padding: '3px 12px',
    fontSize: '12px',
    color: '#52525B',
    fontWeight: '500',
    marginLeft: '10px',
    verticalAlign: 'middle',
  },
};

export default function MovieDetails() {
  const { movieId } = useParams();
  const [movie, setMovie] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [added, setAdded] = useState(false);
  const [similar, setSimilar] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);
  const { token } = useAuth();
  const { isAnime } = useMode();

  const accent = isAnime ? '#EC4899' : '#A855F7';

  useEffect(() => {
    if (!token) return;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      setCurrentUserId(payload.userId || payload.id || payload.sub);
    } catch { setCurrentUserId(null); }
  }, [token]);

  const refreshReviews = async () => {
    try {
      const ep = isAnime
        ? `http://localhost:5000/api/reviews/anime/${movieId}`
        : `http://localhost:5000/api/reviews/${movieId}`;
      const res = await axios.get(ep);
      setReviews(res.data.reviews || []);
    } catch { setReviews([]); }
  };

  useEffect(() => {
    const fetchAll = async (retries = 3) => {
      try {
        const movieEndpoint = isAnime
          ? `http://localhost:5000/api/movies/anime/details/${movieId}`
          : `http://localhost:5000/api/movies/details/${movieId}`;
        const movieRes = await axios.get(movieEndpoint);
        setMovie(movieRes.data);

        const genreId = movieRes.data.genres?.[0]?.id;
        if (genreId) {
          try {
            const genreEndpoint = isAnime
              ? `http://localhost:5000/api/movies/anime/genre/${genreId}`
              : `http://localhost:5000/api/movies/genre/${genreId}`;
            const genreRes = await axios.get(genreEndpoint);
            setSimilar(
              genreRes.data
                .filter(m => m.id !== parseInt(movieId) && m.rhids !== undefined)
                .slice(0, 8)
            );
          } catch { setSimilar([]); }
        }

        await refreshReviews();
      } catch (err) {
        if (retries > 0) setTimeout(() => fetchAll(retries - 1), 1500);
        else { console.error('Movie fetch failed:', err); setLoading(false); }
      } finally { setLoading(false); }
    };
    fetchAll();
  }, [movieId, isAnime]);

  useEffect(() => {
    const checkWatchlist = async () => {
      if (!token) return;
      try {
        const category = isAnime ? 'anime' : 'general';
        const res = await axios.get(
          `http://localhost:5000/api/watchlist?category=${category}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const watchlist = res.data.watchlist || [];
        setAdded(watchlist.some(item =>
          String(item.movie_id) === String(movieId) ||
          String(item.tmdb_id) === String(movieId) ||
          String(item.id) === String(movieId) ||
          String(item.rhids) === String(movieId)
        ));
      } catch (err) { console.error('Check watchlist error:', err.message); }
    };
    checkWatchlist();
  }, [movieId, token, isAnime]);

  const handleAddToWatchlist = async () => {
    if (!token) { alert('Please login first'); return; }
    try {
      const category = isAnime ? 'anime' : 'general';
      await axios.post(
        'http://localhost:5000/api/watchlist',
        { movie_id: movie.rhids || movie.id, note: '', media_type: isAnime ? 'tv' : 'movie', category },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAdded(true);
    } catch (err) {
      if (err.response?.data?.message === 'Movie already in watchlist') { setAdded(true); return; }
      console.error(err);
    }
  };

  const handleSubmitReview = async () => {
    if (!token) { alert('Please login to leave a rating!'); return; }
    const parsed = parseFloat(rating);
    if (!rating || isNaN(parsed)) { alert('Please enter a rating.'); return; }
    if (parsed < 1 || parsed > 10) { alert('Rating must be between 1 and 10.'); return; }
    try {
      setSubmitting(true);
      const ep = isAnime ? 'http://localhost:5000/api/reviews/anime' : 'http://localhost:5000/api/reviews';
      await axios.post(
        ep,
        { movie_id: parseInt(movie.rhids || movieId), rating: parsed, review_text: reviewText.trim() || null },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess('Posted!');
      setRating('');
      setReviewText('');
      await refreshReviews();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      alert(err.response?.data?.message || 'Error posting');
    } finally { setSubmitting(false); }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Delete your review?')) return;
    try {
      const ep = isAnime
        ? `http://localhost:5000/api/reviews/anime/${reviewId}`
        : `http://localhost:5000/api/reviews/${reviewId}`;
      await axios.delete(ep, { headers: { Authorization: `Bearer ${token}` } });
      await refreshReviews();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not delete review');
    }
  };

  const ratingsOnly = reviews.filter(r => r.rating != null);
  const communityAvg = ratingsOnly.length > 0
    ? (ratingsOnly.reduce((sum, r) => sum + parseFloat(r.rating), 0) / ratingsOnly.length).toFixed(1)
    : null;

  const ratingVal = parseFloat(rating) || 0;

  if (loading) return <div style={{ textAlign: 'center', padding: '80px', color: '#A1A1AA' }}>Loading movie...</div>;

  if (!movie) return (
    <div style={{ textAlign: 'center', padding: '80px', color: '#A1A1AA' }}>
      <p style={{ marginBottom: '20px' }}>Couldn't load this movie. TMDB might be slow.</p>
      <button className="btn-primary" onClick={() => window.location.reload()}>Try Again</button>
    </div>
  );

  return (
    <div style={styles.page}>

      {/* TOP SECTION */}
      <div style={styles.topSection}>
        {movie.poster_path && (
          <img
            src={`https://image.tmdb.org/t/p/w400${movie.poster_path}`}
            alt={movie.title || movie.name}
            style={styles.poster}
          />
        )}
        <div style={styles.info}>
          <h1 style={styles.title}>{movie.title || movie.name}</h1>
          <div style={styles.rating}>
            ★ {movie.vote_average?.toFixed(1) || movie.rating?.toFixed(1)}
          </div>
          <div style={{ marginBottom: '16px' }}>
            {movie.genres?.map(g => <span key={g.id} style={styles.badge}>{g.name}</span>)}
            <span style={styles.badge}>{movie.release_date?.split('-')[0] || movie.year}</span>
          </div>
          <p style={styles.overview}>{movie.overview || movie.description}</p>
          <p style={styles.label}>Cast</p>
          <p style={styles.value}>
            {movie.cast?.map(c => c.name).join(', ') || movie.starring?.join(', ') || 'N/A'}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {movie.trailer && (
              <button
                style={styles.trailerBtn}
                onClick={() => window.open(movie.trailer, '_blank')}
                onMouseEnter={e => (e.target.style.background = 'rgba(168,85,247,0.1)')}
                onMouseLeave={e => (e.target.style.background = 'transparent')}
              >
                ▶ Watch Trailer
              </button>
            )}
            <button className="btn-primary" onClick={handleAddToWatchlist}>
              {added ? '✓ Added' : '+ Add to Watchlist'}
            </button>
          </div>
        </div>
      </div>

      <hr style={styles.divider} />

      {/* REVIEWS HEADER */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '10px' }}>
        <h2 className="section-title" style={{ margin: 0 }}>
          Reviews <span style={{ color: accent }}>({reviews.length})</span>
        </h2>
        {communityAvg ? (
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '5px',
            background: `${accent}14`, border: `1px solid ${accent}33`,
            borderRadius: '20px', padding: '3px 12px',
            fontSize: '12px', color: accent, fontWeight: '600',
            marginLeft: '10px', verticalAlign: 'middle',
          }}>
            <span style={{ opacity: 0.6, fontWeight: '500' }}>on WatchGrid</span>
            {communityAvg}<span style={{ opacity: 0.5, fontWeight: '400' }}>/10</span>
          </span>
        ) : (
          <span style={styles.communityPillEmpty}>not rated on WatchGrid yet</span>
        )}
      </div>

      {/* FORM */}
      {token ? (
        <div style={styles.formCard}>
          <p style={{ fontWeight: '600', marginBottom: '18px', color: '#E4E4E7', fontSize: '14px' }}>
            Rate this
          </p>
          <div style={styles.ratingRow}>
            <input
              style={{
                ...styles.ratingInput,
                borderColor: ratingVal > 0 ? accent : '#2A2A35',
                color: ratingVal > 0 ? accent : '#E4E4E7',
              }}
              type="text"
              inputMode="decimal"
              placeholder="—"
              value={rating}
              onChange={e => {
                const v = e.target.value;
                // allow digits and one decimal point only
                if (/^\d*\.?\d*$/.test(v)) setRating(v);
              }}
              onBlur={() => {
                const parsed = parseFloat(rating);
                if (!isNaN(parsed)) {
                  if (parsed > 10) setRating('10');
                  else if (parsed < 1 && rating !== '') setRating('1');
                }
              }}
              onFocus={e => (e.target.style.borderColor = accent)}
            />
            <span style={styles.ratingOutOf}>/10</span>
          </div>

          <textarea
            style={styles.textarea}
            placeholder="Add a review... (optional)"
            value={reviewText}
            onChange={e => setReviewText(e.target.value)}
            onFocus={e => (e.target.style.borderColor = accent)}
            onBlur={e => (e.target.style.borderColor = '#2A2A35')}
          />

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              className="btn-primary"
              onClick={handleSubmitReview}
              disabled={submitting || !rating}
            >
              {submitting ? 'Posting...' : 'Post'}
            </button>
            {success && <span style={{ color: accent, fontSize: '13px' }}>✓ {success}</span>}
          </div>
        </div>
      ) : (
        <div style={{ ...styles.formCard, textAlign: 'center' }}>
          <p style={{ color: '#A1A1AA' }}>
            Please <a href="/login" style={{ color: accent }}>login</a> to rate or review.
          </p>
        </div>
      )}

      {/* REVIEWS LIST */}
      {reviews.length === 0 ? (
        <div style={styles.emptyReviews}>
          <p>No reviews yet — be the first to rate this.</p>
        </div>
      ) : (
        reviews.map(review => (
          <div key={review.id} style={styles.reviewCard}>
            <div style={styles.reviewHeader}>
              <div style={styles.reviewHeaderLeft}>
                <span style={styles.reviewUser}>{review.name}</span>
                <span style={{ color: '#52525B', fontSize: '12px' }}>
                  {new Date(review.created_at).toLocaleDateString('en-US', {
                    year: 'numeric', month: 'long', day: 'numeric',
                  })}
                </span>
              </div>
              <div style={styles.reviewHeaderRight}>
                <span style={{ fontWeight: '700', fontSize: '14px', color: accent }}>
                  {review.rating}/10
                </span>
                {String(review.user_id) === String(currentUserId) && (
                  <button
                    onClick={() => handleDeleteReview(review.id)}
                    style={{
                      background: 'rgba(239,68,68,0.1)',
                      border: '1px solid rgba(239,68,68,0.35)',
                      color: '#EF4444',
                      borderRadius: '8px',
                      padding: '4px 12px',
                      fontSize: '12px',
                      fontWeight: '600',
                      fontFamily: 'Poppins, sans-serif',
                      cursor: 'pointer',
                      transition: 'background 0.2s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(239,68,68,0.22)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'rgba(239,68,68,0.1)')}
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
            {review.review_text && (
              <p style={styles.reviewText}>{review.review_text}</p>
            )}
          </div>
        ))
      )}

      {/* SIMILAR PICKS */}
      {similar.length > 0 && (
        <>
          <h2 className="section-title" style={{ marginTop: '70px', marginBottom: '24px' }}>
            Similar Picks
          </h2>
          <div style={styles.grid}>
            {similar.map(m => (
              <MovieCard
                key={m.id}
                movie={{ ...m, mediaType: isAnime ? 'tv' : 'movie', rhids: m.rhids }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}