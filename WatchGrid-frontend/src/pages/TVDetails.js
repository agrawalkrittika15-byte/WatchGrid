import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';


const styles = {
  page: { padding: '40px', maxWidth: '1100px', margin: '0 auto' },
  topSection: {
    display: 'flex',
    gap: '40px',
    marginBottom: '50px',
    flexWrap: 'wrap',
  },
  poster: {
    width: '280px',
    borderRadius: '16px',
    flexShrink: 0,
    boxShadow: '0 0 30px rgba(168,85,247,0.2)',
  },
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
    alignItems: 'center',
    marginBottom: '10px',
  },
  reviewUser: { fontWeight: '600', color: '#E4E4E7', fontSize: '14px' },
  reviewRating: { color: '#A855F7', fontWeight: '600', fontSize: '14px' },
  reviewText: { color: '#A1A1AA', fontSize: '14px', lineHeight: '1.7' },
  reviewDate: { color: '#52525B', fontSize: '12px', marginTop: '8px' },
  formCard: {
    background: '#18181B',
    border: '1px solid #2A2A35',
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '30px',
  },
  input: {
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
    transition: '0.2s',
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
    transition: '0.2s',
  },
  emptyReviews: {
    textAlign: 'center',
    padding: '40px',
    color: '#A1A1AA',
    background: '#18181B',
    borderRadius: '16px',
    border: '1px solid #2A2A35',
  },
};


export default function TVDetails() {
  const { tvId } = useParams();
  const [show, setShow] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [added, setAdded] = useState(false);
  const { token } = useAuth();


  useEffect(() => {
    const fetchAll = async (retries = 3) => {
      try {
        const showRes = await axios.get(
          `http://localhost:5000/api/movies/tv/${tvId}`
        );
        setShow(showRes.data);


        try {
          const reviewsRes = await axios.get(
            `http://localhost:5000/api/reviews/${tvId}`
          );
          setReviews(reviewsRes.data.reviews || []);
        } catch {
          setReviews([]);
        }


      } catch (err) {
        if (retries > 0) {
          console.log(`Retrying... ${retries} attempts left`);
          setTimeout(() => fetchAll(retries - 1), 1500);
        } else {
          console.error('TV fetch failed:', err);
          setLoading(false);
        }
      } finally {
        setLoading(false);
      }
    };


    fetchAll();
  }, [tvId]);


  // Check if show is already in watchlist
  useEffect(() => {
    const checkWatchlist = async () => {
      if (!token) return;
      try {
        const res = await axios.get(
          'http://localhost:5000/api/watchlist',
          { headers: { Authorization: `Bearer ${token}` } }
        );
        
        const watchlist = res.data.watchlist || [];
        
        const exists = watchlist.some(item =>
          String(item.movie_id) === String(tvId) ||
          String(item.tmdb_id) === String(tvId) ||
          String(item.id) === String(tvId)
        );
        
        setAdded(exists);
      } catch (err) {
        console.error('Check watchlist error:', err.message);
      }
    };


    checkWatchlist();
  }, [tvId, token]);


  const handleAddToWatchlist = async () => {
    if (!token) {
      alert('Please login first');
      return;
    }

    try {
      await axios.post(
        'http://localhost:5000/api/watchlist',
        {
          movie_id: show.id,
          note: '',
          media_type: 'tv',
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setAdded(true);

    } catch (err) {

      if (
        err.response?.data?.message ===
        'Movie already in watchlist'
      ) {
        setAdded(true);
        return;
      }

      console.error(err);
    }
  };


  const handleSubmitReview = async () => {
    if (!token) { alert('Please login to write a review!'); return; }
    if (!rating || !reviewText) { alert('Please fill in rating and review!'); return; }
    if (rating < 1 || rating > 10) { alert('Rating must be between 1 and 10!'); return; }


    try {
      setSubmitting(true);
      await axios.post(
        'http://localhost:5000/api/reviews',
        { movie_id: parseInt(tvId), rating: parseInt(rating), review_text: reviewText },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess('Review posted!');
      setRating('');
      setReviewText('');


      // Refresh reviews
      const res = await axios.get(`http://localhost:5000/api/reviews/${tvId}`);
      setReviews(res.data.reviews);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      alert(err.response?.data?.message || 'Error posting review');
    } finally {
      setSubmitting(false);
    }
  };


  if (loading) return (
    <div style={{ textAlign: 'center', padding: '80px', color: '#A1A1AA' }}>
      Loading...
    </div>
  );


  if (!show) return (
    <div style={{
      textAlign: 'center',
      padding: '80px',
      color: '#A1A1AA',
    }}>
      <p style={{ fontSize: '32px', marginBottom: '16px' }}>⛩️</p>
      <p style={{ marginBottom: '20px' }}>
        Couldn't load this show. TMDB might be slow.
      </p>
      <button
        className="btn-primary"
        onClick={() => window.location.reload()}
      >
        🔄 Try Again
      </button>
    </div>
  );


  return (
    <div style={styles.page}>


      {/* TOP SECTION */}
      <div style={styles.topSection}>
        {show.poster_path && (
          <img
            src={`https://image.tmdb.org/t/p/w400${show.poster_path}`}
            alt={show.title}
            style={styles.poster}
          />
        )}
        <div style={styles.info}>
          <h1 style={styles.title}>{show.title}</h1>
          <div style={styles.rating}>★ {show.vote_average?.toFixed(1)}</div>


          {/* Genres */}
          <div style={{ marginBottom: '16px' }}>
            {show.genres?.map(g => (
              <span key={g.id} style={styles.badge}>{g.name}</span>
            ))}
            {show.first_air_date && (
              <span style={styles.badge}>📅 {show.first_air_date.split('-')[0]}</span>
            )}
          </div>


          <p style={styles.overview}>{show.overview}</p>


          {/* Cast */}
          <p style={styles.label}>Cast</p>
          <p style={styles.value}>
            {show.cast?.map(c => c.name).join(', ')}
          </p>


          {/* Buttons */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {show.trailer && (
              <button
                style={styles.trailerBtn}
                onClick={() => window.open(show.trailer, '_blank')}
                onMouseEnter={(e) => e.target.style.background = 'rgba(168,85,247,0.1)'}
                onMouseLeave={(e) => e.target.style.background = 'transparent'}
              >
                ▶ Watch Trailer
              </button>
            )}
            <button
              className="btn-primary"
              onClick={handleAddToWatchlist}
            >
              {added ? '✓ Added' : '+ Add to Watchlist'}
            </button>
          </div>
        </div>
      </div>


      <hr style={styles.divider} />


      {/* REVIEWS SECTION */}
      <h2 className="section-title" style={{ marginBottom: '24px' }}>
        Reviews <span style={{ color: '#A855F7' }}>({reviews.length})</span>
      </h2>


      {/* ADD REVIEW FORM */}
      {token ? (
        <div style={styles.formCard}>
          <p style={{ fontWeight: '600', marginBottom: '16px', color: '#E4E4E7' }}>
            Write a Review
          </p>
          <input
            style={styles.input}
            type="number"
            min="1"
            max="10"
            placeholder="Rating (1-10)"
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            onFocus={(e) => e.target.style.borderColor = '#A855F7'}
            onBlur={(e) => e.target.style.borderColor = '#2A2A35'}
          />
          <textarea
            style={styles.textarea}
            placeholder="Write your review here..."
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            onFocus={(e) => e.target.style.borderColor = '#A855F7'}
            onBlur={(e) => e.target.style.borderColor = '#2A2A35'}
          />
          <button
            className="btn-primary"
            onClick={handleSubmitReview}
            disabled={submitting}
          >
            {submitting ? 'Posting...' : 'Post Review'}
          </button>
          {success && (
            <span style={{ color: '#A855F7', fontSize: '13px', marginLeft: '12px' }}>
              ✓ {success}
            </span>
          )}
        </div>
      ) : (
        <div style={{ ...styles.formCard, textAlign: 'center' }}>
          <p style={{ color: '#A1A1AA' }}>
            Please <a href="/login" style={{ color: '#A855F7' }}>login</a> to write a review.
          </p>
        </div>
      )}


      {/* REVIEWS LIST */}
      {reviews.length === 0 ? (
        <div style={styles.emptyReviews}>
          <p style={{ fontSize: '24px', marginBottom: '8px' }}>⛩️</p>
          <p>No reviews yet — be the first to review!</p>
        </div>
      ) : (
        reviews.map(review => (
          <div key={review.id} style={styles.reviewCard}>
            <div style={styles.reviewHeader}>
              <span style={styles.reviewUser}>👤 {review.name}</span>
              <span style={styles.reviewRating}>★ {review.rating}/10</span>
            </div>
            <p style={styles.reviewText}>{review.review_text}</p>
            <p style={styles.reviewDate}>
              {new Date(review.created_at).toLocaleDateString('en-US', {
                year: 'numeric', month: 'long', day: 'numeric'
              })}
            </p>
          </div>
        ))
      )}
    </div>
  );
}