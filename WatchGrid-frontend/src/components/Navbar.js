import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Film, Sparkles, Search, User, Clapperboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMode } from '../context/ModeContext';

const styles = {
  links: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    listStyle: 'none',
  },
  link: {
    color: '#A1A1AA',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: '500',
    padding: '6px 14px',
    borderRadius: '8px',
    transition: '0.2s',
    whiteSpace: 'nowrap',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  rightSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flexShrink: 0,
  },
  searchWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  searchBar: {
    background: '#18181B',
    border: '1px solid #2A2A35',
    borderRadius: '8px',
    padding: '8px 40px 8px 16px',
    color: '#E4E4E7',
    fontSize: '14px',
    fontFamily: 'Poppins, sans-serif',
    width: '180px',
    outline: 'none',
    transition: '0.2s',
  },
  searchIcon: {
    position: 'absolute',
    right: '12px',
    background: 'none',
    border: 'none',
    color: '#A1A1AA',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    padding: '0',
    transition: '0.2s',
  },
  profileIcon: {
    width: '34px',
    height: '34px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: '0.2s',
    textDecoration: 'none',
    flexShrink: 0,
  },
  logoutBtn: {
    background: 'transparent',
    border: '1px solid #2A2A35',
    borderRadius: '8px',
    color: '#A1A1AA',
    padding: '6px 12px',
    fontFamily: 'Poppins, sans-serif',
    fontSize: '12px',
    cursor: 'pointer',
    transition: '0.2s',
    whiteSpace: 'nowrap',
  },
  toggleWrapper: {
    display: 'flex',
    alignItems: 'center',
    background: '#0F0F14',
    borderRadius: '8px',
    padding: '3px',
    gap: '2px',
    flexShrink: 0,
    transition: '0.3s',
  },
  toggleBtn: {
    padding: '5px 12px',
    borderRadius: '6px',
    border: 'none',
    background: 'transparent',
    fontSize: '12px',
    fontFamily: 'Poppins, sans-serif',
    fontWeight: '500',
    cursor: 'pointer',
    transition: '0.25s',
    color: '#A1A1AA',
    whiteSpace: 'nowrap',
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
  },
};

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { isAnime, toggleMode } = useMode();
  const [search, setSearch] = useState('');
  const [suggestions, setSuggestions] = useState([]);

  const accent = isAnime ? '#EC4899' : '#A855F7';
  const isActive = (path) => location.pathname === path;

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (search.length < 2) {
        setSuggestions([]);
        return;
      }

      try {
        const endpoint = isAnime
          ? 'http://localhost:5000/api/movies/anime/search'
          : 'http://localhost:5000/api/movies/search';

        const res = await axios.get(
          `${endpoint}?query=${encodeURIComponent(search)}`
        );

        setSuggestions(res.data.slice(0, 6));
      } catch (err) {
        console.error(err);
      }
    };

    const timer = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(timer);
  }, [search, isAnime]);

  useEffect(() => {
    setSuggestions([]);
  }, [location.pathname, location.search]);

  const handleSearch = () => {
    if (!search.trim()) return;
    navigate(`/search?query=${encodeURIComponent(search.trim())}`);
    setSuggestions([]);
    setSearch('');
  };

  return (
    <nav
      style={{
        background: isAnime ? 'rgba(13,13,26,0.85)' : 'rgba(15,15,20,0.85)',
        backdropFilter: 'blur(10px)',
        borderBottom: `1px solid ${isAnime ? '#2A2A45' : '#2A2A35'}`,
        padding: '0 40px',
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <Link
        to="/"
        style={{
          fontSize: '20px',
          fontWeight: '700',
          color: accent,
          textDecoration: 'none',
          letterSpacing: '-0.5px',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <Film size={20} strokeWidth={2.5} />
        WatchGrid
      </Link>

      <ul style={styles.links}>
        {[
          { path: '/', label: 'Home', icon: null },
          { path: '/mystery', label: 'Mystery', icon: <Sparkles size={14} /> },
          { path: '/watchlist', label: 'Watchlist', icon: null },
        ].map(({ path, label, icon }) => (
          <li key={path}>
            <Link
              to={path}
              style={{
                ...styles.link,
                ...(isActive(path)
                  ? {
                      color: accent,
                      background: isAnime
                        ? 'rgba(236,72,153,0.1)'
                        : 'rgba(168,85,247,0.1)',
                    }
                  : {}),
              }}
            >
              {icon}
              {label}
            </Link>
          </li>
        ))}
      </ul>

      <div style={styles.rightSection}>
        <div
          style={{
            ...styles.toggleWrapper,
            border: `1px solid ${isAnime ? '#EC4899' : '#A855F7'}`,
          }}
        >
          <button
            style={{
              ...styles.toggleBtn,
              background: !isAnime ? '#A855F7' : 'transparent',
              color: !isAnime ? 'white' : '#A1A1AA',
              border: !isAnime ? '1px solid #A855F7' : '1px solid transparent',
              boxShadow: !isAnime ? '0 0 20px rgba(168,85,247,0.35)' : 'none',
            }}
            onClick={() => {
              if (!isAnime) return;
              toggleMode();
              setSearch('');
              setSuggestions([]);
              navigate('/');
            }}
          >
            <Clapperboard size={13} />
            General
          </button>

          <button
            style={{
              ...styles.toggleBtn,
              background: isAnime ? '#EC4899' : 'transparent',
              color: isAnime ? 'white' : '#A1A1AA',
              border: isAnime ? '1px solid #EC4899' : '1px solid transparent',
              boxShadow: isAnime ? '0 0 20px rgba(236,72,153,0.35)' : 'none',
            }}
            onClick={() => {
              if (isAnime) return;
              toggleMode();
              setSearch('');
              setSuggestions([]);
              navigate('/');
            }}
          >
            <Sparkles size={13} />
            Anime
          </button>
        </div>

        <div style={styles.searchWrapper}>
          <input
            style={styles.searchBar}
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            onFocus={(e) => (e.target.style.borderColor = accent)}
            onBlur={(e) => {
              e.target.style.borderColor = '#2A2A35';
              setTimeout(() => {
                setSuggestions([]);
              }, 200);
            }}
          />
          <button
            style={styles.searchIcon}
            onClick={handleSearch}
            onMouseEnter={(e) => (e.currentTarget.style.color = accent)}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#A1A1AA')}
          >
            <Search size={15} />
          </button>

          {suggestions.length > 0 && (
            <div
              style={{
                position: 'absolute',
                top: '50px',
                left: 0,
                width: '360px',
                background: 'rgba(15,15,20,0.96)',
                backdropFilter: 'blur(18px)',
                border: '1px solid rgba(168,85,247,0.35)',
                borderRadius: '14px',
                overflow: 'hidden',
                boxShadow:
                  '0 20px 40px rgba(0,0,0,0.45), 0 0 25px rgba(168,85,247,0.15)',
                zIndex: 999,
              }}
            >
              <div
                style={{
                  padding: '12px 14px',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: isAnime ? '#EC4899' : '#A855F7',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  borderBottom: '1px solid rgba(255,255,255,0.05)',
                }}
              >
                Quick Results
              </div>

              {suggestions.map((movie) => (
                <div
                  key={movie.id}
                  onClick={() => {
                    navigate(
                      movie.mediaType === 'tv'
                        ? `/tv/${movie.id}`
                        : `/movie/${movie.id}`
                    );
                    setSearch('');
                    setSuggestions([]);
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(168,85,247,0.12)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                  }}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px',
                    cursor: 'pointer',
                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                    transition: '0.2s',
                  }}
                >
                  <div
                    style={{
                      flex: 1,
                      overflow: 'hidden',
                      paddingRight: '12px',
                    }}
                  >
                    <div
                      style={{
                        color: '#E4E4E7',
                        fontWeight: '600',
                        fontSize: '14px',
                        marginBottom: '5px',
                      }}
                    >
                      {movie.title || movie.name}
                    </div>

                    <div
                      style={{
                        color: '#FBBF24',
                        fontSize: '12px',
                      }}
                    >
                      ★ {movie.vote_average?.toFixed(1) || 'N/A'}
                    </div>
                  </div>

                  <img
                    src={
                      movie.poster_path
                        ? `https://image.tmdb.org/t/p/w92${movie.poster_path}`
                        : 'https://via.placeholder.com/45x65'
                    }
                    alt={movie.title || movie.name}
                    style={{
                      width: '45px',
                      height: '65px',
                      objectFit: 'cover',
                      borderRadius: '8px',
                      flexShrink: 0,
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {user ? (
          <>
            <Link
              to="/profile"
              style={{
                ...styles.profileIcon,
                background: isAnime
                  ? 'rgba(236,72,153,0.15)'
                  : 'rgba(168,85,247,0.15)',
                border: `1px solid ${accent}`,
                color: accent,
              }}
              title={user.name}
            >
              <User size={16} />
            </Link>
            <button
              style={styles.logoutBtn}
              onClick={() => {
                logout();
                navigate('/');
              }}
              onMouseEnter={(e) => (e.target.style.borderColor = accent)}
              onMouseLeave={(e) => (e.target.style.borderColor = '#2A2A35')}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">
              <button className="btn-outline" style={{ padding: '7px 16px', fontSize: '12px' }}>
                Login
              </button>
            </Link>
            <Link to="/signup">
              <button className="btn-primary" style={{ padding: '7px 16px', fontSize: '12px' }}>
                Sign Up
              </button>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}