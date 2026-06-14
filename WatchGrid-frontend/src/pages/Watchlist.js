import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useMode } from '../context/ModeContext';
import { useNavigate } from 'react-router-dom';


const styles = {
  page: { padding: '40px', maxWidth: '800px', margin: '0 auto' },
  empty: {
    textAlign: 'center',
    padding: '80px',
    color: '#A1A1AA',
    background: '#18181B',
    border: '1px solid #2A2A35',
    borderRadius: '20px',
  },
  list: { display: 'flex', flexDirection: 'column', gap: '16px' },
  card: {
    background: '#18181B',
    border: '1px solid #2A2A35',
    borderRadius: '16px',
    padding: '20px',
  },
  topRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '12px',
  },
  title: { fontSize: '16px', fontWeight: '600', color: '#E4E4E7', marginBottom: '4px' },
  rating: { fontSize: '13px', color: '#A855F7' },
  removeBtn: {
    background: 'transparent',
    border: '1px solid #2A2A35',
    borderRadius: '10px',
    color: '#A1A1AA',
    padding: '6px 14px',
    fontFamily: 'Poppins, sans-serif',
    fontSize: '12px',
    cursor: 'pointer',
    transition: '0.2s',
  },
  noteBox: {
    width: '100%',
    background: '#0F0F14',
    border: '1px solid #2A2A35',
    borderRadius: '10px',
    padding: '12px 16px',
    color: '#E4E4E7',
    fontSize: '13px',
    fontFamily: 'Poppins, sans-serif',
    outline: 'none',
    resize: 'vertical',
    minHeight: '70px',
    marginBottom: '8px',
    transition: '0.2s',
  },
  saveBtn: {
    background: 'transparent',
    border: '1px solid #A855F7',
    color: '#A855F7',
    borderRadius: '10px',
    padding: '6px 16px',
    fontFamily: 'Poppins, sans-serif',
    fontSize: '12px',
    cursor: 'pointer',
    marginRight: '8px',
    transition: '0.2s',
  },
  editBtn: {
    background: 'transparent',
    border: 'none',
    color: '#A855F7',
    fontFamily: 'Poppins, sans-serif',
    fontSize: '12px',
    cursor: 'pointer',
    padding: 0,
    marginTop: '6px',
  },
};


function WatchlistCard({ item, token, onRemove, isAnime }) {
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState(item.note || '');
  const [saved, setSaved] = useState(false);
  const [movie, setMovie] = useState(null);
  const [error, setError] = useState('');
  
  const accent = isAnime ? '#EC4899' : '#A855F7';


  useEffect(() => {
    const fetchMovie = async () => {
      try {
        // FIXED: Use anime endpoint if in anime mode, general endpoint otherwise
        const url = isAnime
          ? (
              item.media_type === 'tv'
                ? `http://localhost:5000/api/movies/anime/tv/${item.movie_id}`
                : `http://localhost:5000/api/movies/anime/details/${item.movie_id}`
            )
          : (
              item.media_type === 'tv'
                ? `http://localhost:5000/api/movies/tv/${item.movie_id}`
                : `http://localhost:5000/api/movies/details/${item.movie_id}`
            );
        const res = await axios.get(url);
        setMovie(res.data);
      } catch (err) {
        console.error('Movie fetch error:', err);
      }
    };
    fetchMovie();
  }, [item.movie_id, item.media_type, isAnime]);


  const handleSave = async () => {
    setError('');
    try {
      const category = isAnime ? 'anime' : 'general';
      await axios.put(
        `http://localhost:5000/api/watchlist/${item.movie_id}/note?media_type=${item.media_type}&category=${category}`,
        { note },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error('Note save error:', err.response?.data || err.message);
      setError(err.response?.data?.message || 'Failed to save note');
    }
  };


  const handleDeleteNote = async () => {
    setError('');
    try {
      const category = isAnime ? 'anime' : 'general';
      await axios.put(
        `http://localhost:5000/api/watchlist/${item.movie_id}/note?media_type=${item.media_type}&category=${category}`,
        { note: '' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNote('');
      setEditing(false);
    } catch (err) {
      console.error('Delete note error:', err.response?.data || err.message);
      setError(err.response?.data?.message || 'Failed to delete note');
    }
  };


  const handleRemove = async () => {
    try {
      const category = isAnime ? 'anime' : 'general';
      await axios.delete(
        `http://localhost:5000/api/watchlist/${item.movie_id}?media_type=${item.media_type}&category=${category}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      onRemove(item.movie_id);
    } catch (err) {
      console.error('Remove error:', err);
    }
  };


  const posterUrl = movie?.poster_path
    ? `https://image.tmdb.org/t/p/w200${movie.poster_path}`
    : 'https://via.placeholder.com/100x150/18181B/A855F7?text=No+Image';


  const handleClick = () => {
    if (item.media_type === 'tv') {
      navigate(`/tv/${item.movie_id}`);
    } else {
      navigate(`/movie/${item.movie_id}`);
    }
  };


  return (
    <div style={styles.card}>
      <div style={styles.topRow}>
        <div style={{ display: 'flex', gap: '14px' }}>
          <img
            src={posterUrl}
            alt={movie?.title || movie?.name || 'Movie'}
            style={{
              width: '70px',
              height: '105px',
              objectFit: 'cover',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
            onClick={handleClick}
          />
          <div>
            <p
              style={{
                ...styles.title,
                cursor: 'pointer'
              }}
              onClick={handleClick}
            >
              {movie?.title || movie?.name || `Movie ID: ${item.movie_id}`}
            </p>
            <p style={{ ...styles.rating, color: accent }}>★ {movie?.vote_average?.toFixed(1) || 'N/A'}</p>
          </div>
        </div>
        <button
          style={styles.removeBtn}
          onMouseEnter={(e) => e.target.style.borderColor = accent}
          onMouseLeave={(e) => e.target.style.borderColor = '#2A2A35'}
          onClick={handleRemove}
        >
          Remove
        </button>
      </div>


      {editing ? (
        <div>
          <textarea
            style={styles.noteBox}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a note..."
            onFocus={(e) => e.target.style.borderColor = accent}
            onBlur={(e) => e.target.style.borderColor = '#2A2A35'}
            autoFocus
          />
          {error && <p style={{ color: '#EF4444', fontSize: '12px', marginTop: '6px' }}>{error}</p>}
          <div>
            <button
              style={{
                ...styles.saveBtn,
                borderColor: accent,
                color: accent
              }}
              onClick={handleSave}
            >
              Save Note
            </button>
            <button
              style={{ ...styles.saveBtn, borderColor: '#2A2A35', color: '#A1A1AA' }}
              onClick={() => { setEditing(false); setError(''); }}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div>
          {note && (
            <p style={{ fontSize: '13px', color: '#A1A1AA', fontStyle: 'italic' }}>📝 {note}</p>
          )}
          <button
            style={{
              ...styles.editBtn,
              color: accent
            }}
            onClick={() => setEditing(true)}
          >
            {note ? '✏️ Edit note' : '+ Add note'}
          </button>
          {note && (
            <button
              style={{ ...styles.editBtn, color: '#EF4444', marginLeft: '12px' }}
              onClick={handleDeleteNote}
            >
              🗑️ Delete note
            </button>
          )}
          {saved && (
            <span
              style={{
                color: accent,
                fontSize: '12px',
                marginLeft: '10px'
              }}
            >
              ✓ Saved!
            </span>
          )}
        </div>
      )}
    </div>
  );
}


export default function Watchlist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();
  const { isAnime } = useMode();
  const navigate = useNavigate();
  
  const accent = isAnime ? '#EC4899' : '#A855F7';


  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }


    const fetchWatchlist = async () => {
      setLoading(true);
      try {
        const category = isAnime ? 'anime' : 'general';
        const res = await axios.get(`http://localhost:5000/api/watchlist?category=${category}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setItems(res.data?.watchlist || []);
      } catch (err) {
        console.error('Watchlist fetch error:', err);
      } finally {
        setLoading(false);
      }
    };


    fetchWatchlist();
  }, [token, isAnime, navigate]);


  const handleRemove = (movieId) => {
    setItems(prev => prev.filter(i => i.movie_id !== movieId));
  };


  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px', color: '#A1A1AA' }}>
        Loading...
      </div>
    );
  }


  return (
    <div style={styles.page}>
      <h1 className="section-title" style={{ marginBottom: '30px' }}>
        My <span style={{ color: accent }}>Watchlist</span>
      </h1>


      {items.length === 0 ? (
        <div style={styles.empty}>
          <p style={{ fontSize: '32px', marginBottom: '16px' }}>🎬</p>
          <p>Your watchlist is empty. Go add some movies!</p>
        </div>
      ) : (
        <div style={styles.list}>
          {items.map(item => (
            <WatchlistCard
              key={item.movie_id}
              item={item}
              token={token}
              onRemove={handleRemove}
              isAnime={isAnime}
            />
          ))}
        </div>
      )}
    </div>
  );
}