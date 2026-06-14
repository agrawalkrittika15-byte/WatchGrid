import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useMode } from '../context/ModeContext';
import { Plus, Check } from 'lucide-react';

const styles = {
  card: {
    background: '#18181B',
    borderRadius: '10px',
    border: '1px solid #2A2A35',
    overflow: 'hidden',
    transition: '0.3s',
    cursor: 'pointer',
    width: '180px',
    flexShrink: 0,
  },
  imageWrap: {
    position: 'relative',
    width: '100%',
    height: '260px',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
    transition: '0.3s',
  },
  ratingBadge: {
    position: 'absolute',
    top: '8px',
    right: '8px',
    background: 'rgba(15,15,20,0.75)',
    backdropFilter: 'blur(4px)',
    borderRadius: '6px',
    padding: '3px 8px',
    fontSize: '12px',
    fontWeight: '600',
    color: '#FBBF24',
  },
  info: { padding: '12px' },
  title: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#E4E4E7',
    marginBottom: '8px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  addBtn: {
    width: '100%',
    background: 'transparent',
    border: '1px solid #2A2A35',
    borderRadius: '6px',
    color: '#A1A1AA',
    fontSize: '12px',
    fontFamily: 'Poppins, sans-serif',
    padding: '6px',
    cursor: 'pointer',
    transition: '0.2s',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
  },
};

export default function MovieCard({ movie }) {
  const [hovered, setHovered] = useState(false);
  const [btnHovered, setBtnHovered] = useState(false);
  const [added, setAdded] = useState(false);
  const [loading, setLoading] = useState(false);
  const { token } = useAuth();
  const { isAnime } = useMode();
  const navigate = useNavigate();

  const accent = isAnime ? '#EC4899' : '#A855F7';

  const posterUrl = movie.poster_path
    ? `https://image.tmdb.org/t/p/w300${movie.poster_path}`
    : 'https://via.placeholder.com/180x260/18181B/A855F7?text=No+Image';

  const isTVItem = movie.mediaType === 'tv' || movie.isTV === true;

  useEffect(() => {
    const checkWatchlist = async () => {
      if (!token || !movie?.id) return;

      try {
        const category = isAnime ? 'anime' : 'general';

        const res = await axios.get(
          `http://localhost:5000/api/watchlist?category=${category}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const exists = (res.data.watchlist || []).some(
          item => String(item.movie_id) === String(movie.id)
        );

        setAdded(exists);
      } catch (err) {
        console.error(err);
      }
    };

    checkWatchlist();
  }, [token, movie.id, isAnime]);

  const handleCardClick = () => {
    if (isTVItem) {
      navigate(`/tv/${movie.id}`);
    } else {
      navigate(`/movie/${movie.id}`);
    }
  };

  const handleAddToWatchlist = async (e) => {
    e.stopPropagation();
    if (!token) {
      alert('Please login to add movies to your watchlist!');
      return;
    }
    if (added) return;

    try {
      setLoading(true);
      const category = isAnime ? 'anime' : 'general';
      await axios.post(
        'http://localhost:5000/api/watchlist',
        {
          movie_id: movie.id,
          note: '',
          media_type: isTVItem ? 'tv' : 'movie',
          category,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAdded(true);
    } catch (err) {
      if (err.response?.data?.message === 'Movie already in watchlist') {
        setAdded(true);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        ...styles.card,
        transform: hovered ? 'translateY(-5px)' : 'none',
        boxShadow: hovered ? `0 0 20px ${accent}4D` : 'none',
        borderColor: hovered ? accent : '#2A2A35',
      }}
      onClick={handleCardClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={styles.imageWrap}>
        <img
          src={posterUrl}
          alt={movie.title || movie.name}
          loading="lazy"
          style={{
            ...styles.image,
            filter: hovered ? 'brightness(1.1)' : 'brightness(1)',
            transform: hovered ? 'scale(1.05)' : 'scale(1)',
          }}
        />
        {typeof movie.vote_average === 'number' && movie.vote_average > 0 && (
          <div style={styles.ratingBadge}>
            ★ {movie.vote_average.toFixed(1)}
          </div>
        )}
      </div>

      <div style={styles.info}>
        <p style={styles.title}>{movie.title || movie.name}</p>
        <button
          style={{
            ...styles.addBtn,
            borderColor: added ? accent : btnHovered ? accent : '#2A2A35',
            color: added ? accent : btnHovered ? accent : '#A1A1AA',
          }}
          onMouseEnter={() => setBtnHovered(true)}
          onMouseLeave={() => setBtnHovered(false)}
          onClick={handleAddToWatchlist}
          disabled={loading}
        >
          {loading ? '...' : added ? (<><Check size={13} /> Added</>) : (<><Plus size={13} /> Watchlist</>)}
        </button>
      </div>
    </div>
  );
}