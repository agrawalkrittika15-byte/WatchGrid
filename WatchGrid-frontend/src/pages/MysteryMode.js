import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useMode } from '../context/ModeContext';
import { Star, Plus, Check, RotateCw, Shuffle, Clapperboard } from 'lucide-react';

const S = {
  page: {
    minHeight: '100vh',
    background: '#08080f',
    fontFamily: "'Inter', sans-serif",
    position: 'relative',
    overflow: 'hidden',
  },
  orb1: {
    position: 'fixed', top: '-200px', right: '-150px',
    width: '480px', height: '480px', borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(109,40,217,0.13), transparent 70%)',
    filter: 'blur(70px)', pointerEvents: 'none', zIndex: 0,
  },
  orb2: {
    position: 'fixed', bottom: '-200px', left: '-150px',
    width: '480px', height: '480px', borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(124,58,237,0.09), transparent 70%)',
    filter: 'blur(80px)', pointerEvents: 'none', zIndex: 0,
  },
  wrap: {
    maxWidth: '880px',
    margin: '0 auto',
    padding: '44px 28px 80px',
    position: 'relative',
    zIndex: 1,
  },
  hero: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '40px',
    marginBottom: '40px',
    paddingBottom: '36px',
    borderBottom: '1px solid rgba(124,58,237,0.12)',
    flexWrap: 'wrap',
  },
  heroLeft: { flex: 1, minWidth: '260px' },
  eyebrow: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    color: '#7c3aed',
    fontSize: '11px',
    fontWeight: '700',
    letterSpacing: '3px',
    textTransform: 'uppercase',
    marginBottom: '14px',
  },
  eyebrowDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: '#7c3aed',
    boxShadow: '0 0 8px rgba(124,58,237,0.8)',
  },
  heroTitle: {
    fontSize: 'clamp(28px, 4vw, 42px)',
    fontWeight: '900',
    lineHeight: 1.08,
    letterSpacing: '-1.2px',
    color: '#ede9fe',
    marginBottom: '12px',
  },
  heroAccent: {
    display: 'block',
    color: 'inherit',
  },
  heroSub: {
    color: '#5a5a78',
    fontSize: '14px',
    lineHeight: '1.75',
    maxWidth: '360px',
  },
  heroStats: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1px',
    border: '1px solid rgba(124,58,237,0.18)',
    borderRadius: '16px',
    overflow: 'hidden',
    flexShrink: 0,
    minWidth: '170px',
  },
  statRow: {
    padding: '14px 20px',
    background: 'rgba(14,12,26,0.95)',
    borderBottom: '1px solid rgba(124,58,237,0.1)',
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  statVal: {
    color: '#c084fc',
    fontSize: '20px',
    fontWeight: '800',
    letterSpacing: '-0.5px',
  },
  statLabel: {
    color: '#3e3e56',
    fontSize: '10px',
    fontWeight: '600',
    letterSpacing: '1.5px',
    textTransform: 'uppercase',
  },
  sectionLabel: {
    color: '#3e3e56',
    fontSize: '10px',
    fontWeight: '700',
    letterSpacing: '3px',
    textTransform: 'uppercase',
    marginBottom: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  labelLine: {
    flex: 1,
    height: '1px',
    background: 'rgba(124,58,237,0.12)',
  },
  genreGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))',
    gap: '8px',
    marginBottom: '24px',
  },
  genreBtn: {
    padding: '11px 10px',
    borderRadius: '10px',
    border: '1px solid rgba(30,28,50,1)',
    background: 'rgba(12,11,22,0.98)',
    color: '#5a5a78',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    letterSpacing: '0.2px',
    textAlign: 'center',
    lineHeight: '1.3',
  },
  revealBtn: {
    width: '100%',
    padding: '17px',
    border: 'none',
    borderRadius: '12px',
    color: '#fff',
    fontSize: '14px',
    fontWeight: '800',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    position: 'relative',
    overflow: 'hidden',
    transition: 'all 0.18s ease',
    marginBottom: '10px',
    letterSpacing: '0.4px',
  },
  revealShine: {
    position: 'absolute',
    top: 0,
    left: '-80%',
    width: '55%',
    height: '100%',
    background: 'linear-gradient(120deg, transparent, rgba(255,255,255,0.18), transparent)',
    transform: 'skewX(-20deg)',
    animation: 'shine 2.8s ease-in-out infinite',
  },
  loadingWrap: {
    textAlign: 'center',
    padding: '44px 0',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '14px',
  },
  loadingBar: {
    width: '180px',
    height: '2px',
    background: 'rgba(30,28,50,1)',
    borderRadius: '2px',
    overflow: 'hidden',
  },
  loadingFill: {
    height: '100%',
    width: '40%',
    background: 'linear-gradient(90deg, transparent, #7c3aed, transparent)',
    animation: 'loadSlide 1.4s ease-in-out infinite',
  },
  loadingText: {
    color: '#3e3e56',
    fontSize: '12px',
    letterSpacing: '1.5px',
    textTransform: 'uppercase',
  },
  cardWrap: {
    marginTop: '22px',
    borderRadius: '18px',
    background: 'linear-gradient(135deg, rgba(109,40,217,0.22), rgba(88,28,135,0.06) 60%, transparent)',
    padding: '1px',
    boxShadow: '0 20px 60px -16px rgba(88,28,135,0.4)',
    animation: 'fadeUp 0.35s ease forwards',
  },
  card: {
    borderRadius: '17px',
    background: 'linear-gradient(160deg, #100f1e 0%, #0b0a18 100%)',
    padding: '28px',
  },
  pickedBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    borderBottom: '1px solid rgba(124,58,237,0.2)',
    paddingBottom: '14px',
    marginBottom: '22px',
    width: '100%',
    color: '#5a5a78',
    fontSize: '11px',
    fontWeight: '700',
    letterSpacing: '2.5px',
    textTransform: 'uppercase',
  },
  posterRow: {
    display: 'flex',
    gap: '24px',
    marginBottom: '22px',
    flexWrap: 'wrap',
  },
  poster: {
    width: '120px',
    flexShrink: 0,
    borderRadius: '10px',
    border: '1px solid rgba(109,40,217,0.3)',
    boxShadow: '0 8px 28px rgba(88,28,135,0.3)',
  },
  movieMeta: { flex: 1, minWidth: '200px' },
  movieTitle: {
    fontSize: '21px',
    fontWeight: '800',
    color: '#ede9fe',
    marginBottom: '10px',
    lineHeight: 1.2,
    letterSpacing: '-0.4px',
  },
  badgeRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    marginBottom: '12px',
  },
  genrePill: {
    background: 'rgba(88,28,135,0.2)',
    border: '1px solid rgba(109,40,217,0.28)',
    color: '#a78bfa',
    padding: '3px 11px',
    borderRadius: '6px',
    fontSize: '11px',
    fontWeight: '600',
    letterSpacing: '0.3px',
  },
  ratingPill: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    background: 'rgba(8,6,18,0.9)',
    border: '1px solid rgba(30,28,50,1)',
    borderRadius: '8px',
    padding: '5px 12px',
    color: '#ede9fe',
    fontSize: '13px',
    fontWeight: '700',
  },
  metaRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '20px',
    marginTop: '14px',
  },
  metaLabel: {
    color: '#3e3e56',
    fontSize: '9px',
    fontWeight: '700',
    letterSpacing: '2px',
    textTransform: 'uppercase',
    marginBottom: '3px',
  },
  metaValue: {
    color: '#8b7db0',
    fontSize: '13px',
    fontWeight: '600',
  },
  divider: {
    border: 'none',
    borderTop: '1px solid rgba(30,28,50,0.8)',
    margin: '20px 0',
  },
  overviewLabel: {
    color: '#3e3e56',
    fontSize: '9px',
    fontWeight: '700',
    letterSpacing: '2px',
    textTransform: 'uppercase',
    marginBottom: '8px',
  },
  overviewText: {
    color: '#7c7098',
    fontSize: '14px',
    lineHeight: '1.8',
  },
  actionRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '10px',
    marginTop: '24px',
  },
  addBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    border: 'none',
    borderRadius: '9px',
    padding: '10px 20px',
    color: '#fff',
    fontSize: '13px',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  addBtnDone: {
    background: 'transparent',
    border: '1px solid rgba(30,28,50,1)',
    color: '#3e3e56',
    cursor: 'default',
    boxShadow: 'none',
  },
  rollBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    background: 'transparent',
    border: '1px solid rgba(109,40,217,0.3)',
    borderRadius: '9px',
    padding: '10px 20px',
    color: '#7c3aed',
    fontSize: '13px',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  errorBox: {
    textAlign: 'center',
    padding: '28px',
    background: 'rgba(12,11,22,0.98)',
    border: '1px solid rgba(30,28,50,1)',
    borderRadius: '12px',
    marginTop: '18px',
    color: '#3e3e56',
    fontSize: '13px',
  },
};

export default function MysteryMode() {
  const { isAnime } = useMode();
  const { token } = useAuth();
  const accent = isAnime ? '#EC4899' : '#A855F7';

  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState(null);
  const [movie, setMovie] = useState(null);
  const [added, setAdded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const [revealError, setRevealError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const fetchGenres = async (retries = 3) => {
      try {
        const res = await axios.get('http://localhost:5000/api/movies/genres');
        if (!cancelled && res.data?.length) {
          setGenres(res.data);
          setDataLoading(false);
        }
      } catch {
        if (retries > 0) setTimeout(() => fetchGenres(retries - 1), 2000);
        else if (!cancelled) setDataLoading(false);
      }
    };
    setDataLoading(true);
    fetchGenres();
    return () => { cancelled = true; };
  }, [isAnime]);

  const handleReveal = async () => {
    if (!selectedGenre) return;
    try {
      setLoading(true);
      setMovie(null);
      setAdded(false);
      setRevealError('');
      const res = await axios.get(
        isAnime
          ? `http://localhost:5000/api/movies/anime/genre/${selectedGenre.id}`
          : `http://localhost:5000/api/movies/genre/${selectedGenre.id}`
      );
      const movies = res.data;
      if (!movies?.length) {
        setRevealError('No results found. Try another genre!');
        return;
      }
      const random = movies[Math.floor(Math.random() * Math.min(movies.length, 20))];
      const details = await axios.get(
        isAnime
          ? `http://localhost:5000/api/movies/tv/${random.id}`
          : `http://localhost:5000/api/movies/details/${random.id}`
      );
      setMovie(details.data);
    } catch {
      setRevealError("Couldn't fetch a pick right now. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddToWatchlist = async () => {
    if (!token) {
      alert('Please login first!');
      return;
    }
    try {
      const category = isAnime ? 'anime' : 'general';
      await axios.post(
        'http://localhost:5000/api/watchlist',
        {
          movie_id: movie.id,
          note: '',
          media_type: isAnime ? 'tv' : 'movie',
          category,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAdded(true);
    } catch (err) {
      if (err.response?.data?.message === 'Movie already in watchlist') {
        setAdded(true);
      }
    }
  };

  return (
    <div style={S.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap');
        @keyframes shine { 0%{left:-80%} 55%{left:120%} 100%{left:120%} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes loadSlide { 0%{transform:translateX(-200%)} 100%{transform:translateX(400%)} }
        .genre-btn:hover:not(.active) {
          border-color: ${accent}4D !important;
          color: ${accent} !important;
          background: rgba(88,28,135,0.1) !important;
          transform: translateY(-1px);
        }
        .reveal-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 40px ${accent}4D !important;
        }
        .roll-btn:hover {
          background: rgba(88,28,135,0.12) !important;
          border-color: ${accent}4D !important;
        }
        .add-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 24px ${accent}4D !important;
        }
      `}</style>

      <div style={S.orb1} />
      <div style={S.orb2} />

      <div style={S.wrap}>
        <div style={S.hero}>
          <div style={S.heroLeft}>
            <div style={S.eyebrow}>
              <span
                style={{
                  ...S.eyebrowDot,
                  background: accent,
                  boxShadow: `0 0 8px ${accent}CC`,
                }}
              />
              Mystery Mode
            </div>
            <h1 style={S.heroTitle}>
              Not sure what
              <span style={{ color: accent }}>to watch?</span>
            </h1>
            <p style={S.heroSub}>
              Pick a genre. We'll handle the rest — a curated surprise pick, every time.
            </p>
          </div>

          <div style={S.heroStats}>
            {[
              { val: '10K+', label: 'Titles Available' },
              { val: genres.length || '—', label: 'Genres' },
              { val: 'Random', label: 'Every Pick' },
            ].map(({ val, label }, i) => (
              <div
                key={label}
                style={{
                  ...S.statRow,
                  borderBottom: i < 2 ? '1px solid rgba(124,58,237,0.1)' : 'none',
                }}
              >
                <span style={{ ...S.statVal, color: accent }}>{val}</span>
                <span style={S.statLabel}>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {dataLoading ? (
          <div style={S.loadingWrap}>
            <div style={S.loadingBar}>
              <div style={S.loadingFill} />
            </div>
            <p style={S.loadingText}>Loading genres</p>
          </div>
        ) : (
          <>
            <p style={S.sectionLabel}>
              Choose a genre
              <span style={S.labelLine} />
            </p>
            <div style={S.genreGrid}>
              {genres.map((item) => {
                const active = selectedGenre?.id === item.id;
                return (
                  <button
                    key={item.id}
                    className={`genre-btn${active ? ' active' : ''}`}
                    style={{
                      ...S.genreBtn,
                      background: active
                        ? isAnime
                          ? '#EC4899'
                          : '#A855F7'
                        : 'rgba(12,11,22,0.98)',
                      borderColor: active ? accent : 'rgba(30,28,50,1)',
                      color: active ? '#fff' : '#5a5a78',
                      boxShadow: active ? `0 0 16px ${accent}4D` : 'none',
                      transform: active ? 'translateY(-1px)' : 'none',
                    }}
                    onClick={() => {
                      setSelectedGenre(item);
                      setMovie(null);
                      setRevealError('');
                    }}
                  >
                    {item.name}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {selectedGenre && (
          <button
            className="reveal-btn"
            style={{
              ...S.revealBtn,
              background: isAnime
                ? 'linear-gradient(135deg,#EC4899,#F472B6)'
                : 'linear-gradient(135deg,#A855F7,#8B5CF6)',
              boxShadow: isAnime
                ? '0 6px 30px rgba(236,72,153,0.38)'
                : '0 6px 30px rgba(168,85,247,0.38)',
            }}
            onClick={handleReveal}
            disabled={loading}
          >
            <Shuffle size={17} />
            {movie ? 'Pick Another' : `Reveal a ${isAnime ? 'Title' : 'Movie'}`}
            <span style={S.revealShine} />
          </button>
        )}

        {loading && (
          <div style={S.loadingWrap}>
            <div style={S.loadingBar}>
              <div style={S.loadingFill} />
            </div>
            <p style={S.loadingText}>Finding your next watch</p>
          </div>
        )}

        {!loading && revealError && (
          <div style={S.errorBox}>
            <p style={{ marginBottom: '12px' }}>{revealError}</p>
            <button
              className="roll-btn"
              style={{
                ...S.rollBtn,
                color: accent,
                border: `1px solid ${accent}4D`,
              }}
              onClick={handleReveal}
            >
              <RotateCw size={13} /> Try Again
            </button>
          </div>
        )}

        {movie && !loading && (
          <div style={S.cardWrap}>
            <div style={S.card}>
              <div style={S.pickedBadge}>
                <Clapperboard size={13} style={{ color: accent }} />
                <span>
                  Your Pick for <span style={{ color: accent }}>{selectedGenre?.name}</span>
                </span>
              </div>

              <div style={S.posterRow}>
                {movie.poster_path && (
                  <img
                    style={{
                      ...S.poster,
                      border: `1px solid ${accent}4D`,
                      boxShadow: `0 8px 28px ${accent}4D`,
                    }}
                    src={`https://image.tmdb.org/t/p/w300${movie.poster_path}`}
                    alt={movie.title || movie.name}
                  />
                )}
                <div style={S.movieMeta}>
                  <h2 style={S.movieTitle}>{movie.title || movie.name}</h2>

                  <div style={S.badgeRow}>
                    {movie.genres?.map((g) => (
                      <span key={g.id} style={S.genrePill}>
                        {g.name}
                      </span>
                    ))}
                  </div>

                  <span style={S.ratingPill}>
                    <Star size={13} fill={accent} color={accent} />
                    {movie.vote_average?.toFixed(1)} / 10
                  </span>

                  <div style={S.metaRow}>
                    {movie.release_date && (
                      <div>
                        <p style={S.metaLabel}>Year</p>
                        <p style={S.metaValue}>{movie.release_date.slice(0, 4)}</p>
                      </div>
                    )}
                    {movie.runtime && (
                      <div>
                        <p style={S.metaLabel}>Runtime</p>
                        <p style={S.metaValue}>
                          {Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m
                        </p>
                      </div>
                    )}
                    {movie.original_language && (
                      <div>
                        <p style={S.metaLabel}>Language</p>
                        <p style={S.metaValue}>{movie.original_language.toUpperCase()}</p>
                      </div>
                    )}
                    {movie.vote_count && (
                      <div>
                        <p style={S.metaLabel}>Votes</p>
                        <p style={S.metaValue}>{movie.vote_count.toLocaleString()}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <hr style={S.divider} />

              <p style={S.overviewLabel}>Overview</p>
              <p style={S.overviewText}>{movie.overview}</p>

              <div style={S.actionRow}>
                <button
                  className="add-btn"
                  style={{
                    ...S.addBtn,
                    ...(added ? S.addBtnDone : {}),
                    background: added
                      ? 'transparent'
                      : `linear-gradient(120deg, #9333ea, ${accent})`,
                    boxShadow: added ? 'none' : `0 4px 18px ${accent}4D`,
                  }}
                  onClick={handleAddToWatchlist}
                  disabled={added}
                >
                  {added ? <Check size={14} /> : <Plus size={14} />}
                  {added ? 'In Watchlist' : 'Add to Watchlist'}
                </button>

                <button
                  className="roll-btn"
                  style={{
                    ...S.rollBtn,
                    color: accent,
                    border: `1px solid ${accent}4D`,
                  }}
                  onClick={handleReveal}
                >
                  <Shuffle size={14} /> Pick Another
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}