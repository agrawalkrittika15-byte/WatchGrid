import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useMode } from '../context/ModeContext';
import MovieCard from '../components/MovieCard';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  TrendingUp,
  Tv,
  Gem,
  Sparkles,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  Bookmark,
} from 'lucide-react';

const styles = {
  page: { padding: '0 40px 60px', maxWidth: '1200px', margin: '0 auto' },

  /* ---------- HERO / CAROUSEL ---------- */
  hero: {
    position: 'relative',
    borderRadius: '16px',
    overflow: 'hidden',
    marginBottom: '56px',
    minHeight: '420px',
    maxHeight: '58vh',
    border: '1px solid rgba(255,255,255,0.07)',
    boxShadow: '0 8px 48px rgba(0,0,0,0.55)',
  },
  heroTrack: {
    display: 'flex',
    width: '100%',
    height: '100%',
    transition: 'transform 0.65s cubic-bezier(0.65, 0, 0.35, 1)',
  },
  heroSlide: {
    position: 'relative',
    flex: '0 0 100%',
    minHeight: '420px',
    maxHeight: '58vh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-end',
  },
  heroBackdrop: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    opacity: 0.38,
    transform: 'scale(1.03)',
  },
  heroOverlay: {
    position: 'absolute',
    inset: 0,
    background:
      'linear-gradient(180deg, rgba(15,15,20,0.05) 0%, rgba(15,15,20,0.55) 45%, #0F0F14 100%)',
  },
  /* subtle left-side vignette so text is always readable */
  heroVignette: {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(90deg, rgba(15,15,20,0.72) 0%, transparent 55%)',
  },
  heroContent: {
    position: 'relative',
    padding: '40px 52px',
    zIndex: 1,
    maxWidth: '560px',
  },
  heroEyebrow: {
    fontSize: '11px',
    fontWeight: '700',
    letterSpacing: '3px',
    textTransform: 'uppercase',
    marginBottom: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  heroEyebrowLine: {
    display: 'inline-block',
    width: '28px',
    height: '2px',
    borderRadius: '2px',
    flexShrink: 0,
  },
  heroTitle: {
    fontSize: '36px',
    fontWeight: '800',
    color: '#F1F1F3',
    marginBottom: '14px',
    lineHeight: 1.12,
    letterSpacing: '-0.5px',
  },
  heroSubtitle: {
    fontSize: '14px',
    color: '#9B9BA8',
    marginBottom: '30px',
    lineHeight: 1.65,
  },
  heroBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    border: 'none',
    borderRadius: '10px',
    padding: '11px 22px',
    fontFamily: 'Poppins, sans-serif',
    fontSize: '13px',
    fontWeight: '600',
    color: 'white',
    cursor: 'pointer',
    transition: 'transform 0.2s, opacity 0.2s, box-shadow 0.2s',
    letterSpacing: '0.2px',
  },

  /* progress bar */
  heroProgress: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    height: '3px',
    background: 'rgba(255,255,255,0.12)',
    width: '100%',
    zIndex: 3,
  },
  heroProgressFill: {
    height: '100%',
    transition: 'width 0.1s linear',
    borderRadius: '0 2px 2px 0',
  },

  /* arrows */
  heroArrow: {
    position: 'absolute',
    top: '50%',
    transform: 'translateY(-50%)',
    zIndex: 2,
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    border: '1px solid rgba(255,255,255,0.12)',
    background: 'rgba(10,10,15,0.6)',
    color: '#E4E4E7',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    backdropFilter: 'blur(6px)',
    transition: 'background 0.2s, border-color 0.2s',
  },
  heroArrowLeft: { left: '18px' },
  heroArrowRight: { right: '18px' },

  /* dots */
  heroDots: {
    position: 'absolute',
    bottom: '22px',
    right: '28px',
    zIndex: 2,
    display: 'flex',
    gap: '7px',
    alignItems: 'center',
  },
  heroDot: {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.2)',
    cursor: 'pointer',
    transition: 'all 0.25s',
    border: 'none',
    padding: 0,
  },
  heroDotActive: {
    width: '22px',
    borderRadius: '4px',
  },

  /* ---------- SECTIONS ---------- */
  section: { marginBottom: '52px' },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    flexWrap: 'wrap',
    gap: '12px',
  },
  sectionTitleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  sectionTitle: {
    margin: 0,
    fontSize: '17px',
    fontWeight: '700',
    color: '#E4E4E7',
    letterSpacing: '-0.2px',
  },
  sectionIconWrap: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  seeAllBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: '12px',
    fontWeight: '600',
    textDecoration: 'none',
    padding: '6px 13px',
    borderRadius: '8px',
    border: '1px solid',
    letterSpacing: '0.3px',
    transition: 'opacity 0.2s',
  },
  scrollRow: {
    display: 'flex',
    gap: '16px',
    overflowX: 'auto',
    paddingBottom: '12px',
    /* hide scrollbar but keep scroll */
    scrollbarWidth: 'none',
    msOverflowStyle: 'none',
  },

  /* ---------- DIVIDER ---------- */
  divider: {
    height: '1px',
    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.07) 30%, rgba(255,255,255,0.07) 70%, transparent)',
    marginBottom: '52px',
  },
};

/* Hide webkit scrollbar globally for scroll rows */
const scrollbarHideStyle = `
  .scroll-hide::-webkit-scrollbar { display: none; }
`;

function SectionHeader({ title, icon, browseKey, accent, iconBg }) {
  return (
    <div style={styles.sectionHeader}>
      <div style={styles.sectionTitleRow}>
        <div style={{ ...styles.sectionIconWrap, background: iconBg }}>
          {icon}
        </div>
        <h2 style={styles.sectionTitle}>{title}</h2>
      </div>
      {browseKey && (
        <Link
          to={`/browse/${browseKey}`}
          style={{
            ...styles.seeAllBtn,
            color: accent,
            borderColor: `${accent}40`,
            background: `${accent}10`,
          }}
          onMouseEnter={e => (e.currentTarget.style.opacity = '0.75')}
          onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
        >
          See all <ChevronRight size={13} />
        </Link>
      )}
    </div>
  );
}

const fetchWithRetry = async (url, retries = 3) => {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await axios.get(url);
      if (res.data?.length) return res.data;
    } catch {
      await new Promise(r => setTimeout(r, 1000));
    }
  }
  return [];
};

const AUTOPLAY_INTERVAL = 7000;

/* ---------- HERO CAROUSEL ---------- */
function HeroCarousel({ slides }) {
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef(null);
  const progressRef = useRef(null);
  const startTimeRef = useRef(null);

  const goTo = useCallback(
    (i) => {
      const next = ((i % slides.length) + slides.length) % slides.length;
      setIndex(next);
      setProgress(0);
    },
    [slides.length]
  );

  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);

  useEffect(() => {
    if (slides.length <= 1) return;
    setProgress(0);
    startTimeRef.current = Date.now();

    const tick = () => {
      const elapsed = Date.now() - startTimeRef.current;
      const pct = Math.min((elapsed / AUTOPLAY_INTERVAL) * 100, 100);
      setProgress(pct);
      if (pct < 100) {
        progressRef.current = requestAnimationFrame(tick);
      } else {
        setIndex(i => (i + 1) % slides.length);
        setProgress(0);
      }
    };

    progressRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(progressRef.current);
  }, [index, slides.length]);

  if (!slides.length) return null;

  const accent = slides[index].accent;

  return (
    <div style={styles.hero}>
      <style>{scrollbarHideStyle}</style>
      <div
        style={{
          ...styles.heroTrack,
          transform: `translateX(-${index * 100}%)`,
        }}
      >
        {slides.map((slide, i) => (
          <div key={i} style={styles.heroSlide}>
            {slide.backdrop && (
              <img src={slide.backdrop} alt="" style={styles.heroBackdrop} />
            )}
            <div style={styles.heroOverlay} />
            <div style={styles.heroVignette} />
            <div style={styles.heroContent}>
              <p style={{ ...styles.heroEyebrow, color: slide.accent }}>
                <span style={{ ...styles.heroEyebrowLine, background: slide.accent }} />
                {slide.eyebrow}
              </p>
              <h1 style={styles.heroTitle}>
                {slide.titlePrefix}{' '}
                <span style={{ color: slide.accent }}>{slide.titleAccent}</span>
              </h1>
              <p style={styles.heroSubtitle}>{slide.subtitle}</p>
              <button
                style={{
                  ...styles.heroBtn,
                  background: slide.accent,
                  boxShadow: `0 4px 20px ${slide.accent}55`,
                }}
                onClick={slide.onClick}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = `0 6px 28px ${slide.accent}77`;
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = `0 4px 20px ${slide.accent}55`;
                }}
              >
                {slide.icon}
                {slide.cta}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* progress bar */}
      <div style={styles.heroProgress}>
        <div
          style={{
            ...styles.heroProgressFill,
            width: `${progress}%`,
            background: accent,
          }}
        />
      </div>

      {slides.length > 1 && (
        <>
          <button
            aria-label="Previous slide"
            style={{ ...styles.heroArrow, ...styles.heroArrowLeft }}
            onClick={prev}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'rgba(10,10,15,0.9)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'rgba(10,10,15,0.6)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)';
            }}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            aria-label="Next slide"
            style={{ ...styles.heroArrow, ...styles.heroArrowRight }}
            onClick={next}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'rgba(10,10,15,0.9)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'rgba(10,10,15,0.6)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)';
            }}
          >
            <ChevronRight size={18} />
          </button>

          <div style={styles.heroDots}>
            {slides.map((_, i) => (
              <button
                key={i}
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => goTo(i)}
                style={{
                  ...styles.heroDot,
                  ...(i === index
                    ? { ...styles.heroDotActive, background: accent }
                    : {}),
                }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function Home() {
  const { isAnime } = useMode();
  const { token } = useAuth();

  const [trending, setTrending] = useState([]);
  const [trendingTV, setTrendingTV] = useState([]);
  const [hiddenGems, setHiddenGems] = useState([]);
  const [hiddenGemsTV, setHiddenGemsTV] = useState([]);

  const [animeTrending, setAnimeTrending] = useState([]);
  const [animeMovies, setAnimeMovies] = useState([]);
  const [animeHiddenGems, setAnimeHiddenGems] = useState([]);

  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const accent = isAnime ? '#EC4899' : '#A855F7';

  /* icon background: very subtle tinted bg */
  const iconBg = isAnime ? 'rgba(236,72,153,0.12)' : 'rgba(168,85,247,0.12)';

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);
      if (isAnime) {
        const requests = [
          fetchWithRetry('http://localhost:5000/api/movies/anime/trending'),
          fetchWithRetry('http://localhost:5000/api/movies/anime/movies'),
          fetchWithRetry('http://localhost:5000/api/movies/anime/hidden-gems'),
        ];

        if (token) {
          requests.push(
            axios.get('http://localhost:5000/api/watchlist', {
              headers: { Authorization: `Bearer ${token}` },
            })
          );
        }

        const results = await Promise.all(requests);
        const at = results[0];
        const am = results[1];
        const ahg = results[2];
        const watchlist = token && results[3] ? results[3].data.watchlist || [] : [];
        const watchlistIds = new Set(watchlist.map(item => String(item.movie_id)));

        setAnimeTrending(at.map(m => ({ ...m, isInWatchlist: watchlistIds.has(String(m.id)) })));
        setAnimeMovies(am.map(m => ({ ...m, isInWatchlist: watchlistIds.has(String(m.id)) })));
        setAnimeHiddenGems(ahg.map(m => ({ ...m, isInWatchlist: watchlistIds.has(String(m.id)) })));
      } else {
        const requests = [
          fetchWithRetry('http://localhost:5000/api/movies/trending'),
          fetchWithRetry('http://localhost:5000/api/movies/trending-tv'),
          fetchWithRetry('http://localhost:5000/api/movies/hidden-gems'),
          fetchWithRetry('http://localhost:5000/api/movies/hidden-gems-tv'),
        ];

        if (token) {
          requests.push(
            axios.get('http://localhost:5000/api/watchlist', {
              headers: { Authorization: `Bearer ${token}` },
            })
          );
        }

        const results = await Promise.all(requests);
        const t = results[0];
        const tv = results[1];
        const gems = results[2];
        const gemsTV = results[3];
        const watchlist = token && results[4] ? results[4].data.watchlist || [] : [];
        const watchlistIds = new Set(watchlist.map(item => String(item.movie_id)));

        setTrending(t.map(m => ({ ...m, isInWatchlist: watchlistIds.has(String(m.id)) })));
        setTrendingTV(tv.map(m => ({ ...m, isInWatchlist: watchlistIds.has(String(m.id)) })));
        setHiddenGems(gems.map(m => ({ ...m, isInWatchlist: watchlistIds.has(String(m.id)) })));
        setHiddenGemsTV(gemsTV.map(m => ({ ...m, isInWatchlist: watchlistIds.has(String(m.id)) })));
      }
      setLoading(false);
    };
    loadAll();
  }, [isAnime, token]);

  if (loading)
    return (
      <div
        style={{
          textAlign: 'center',
          padding: '80px',
          color: '#6B6B7A',
          fontSize: '14px',
          letterSpacing: '0.5px',
        }}
      >
        Loading...
      </div>
    );

  const backdropFor = (item) =>
    item?.backdrop_path ? `https://image.tmdb.org/t/p/original${item.backdrop_path}` : null;

  let slides = [];

  if (isAnime) {
    slides = [
      {
        eyebrow: 'Anime · Curated',
        titlePrefix: 'Discover Your Next',
        titleAccent: 'Obsession',
        subtitle:
          'Trending series, hidden anime gems, and surprise picks — all in one place.',
        cta: 'Try Mystery Mode',
        icon: <Shuffle size={15} />,
        onClick: () => navigate('/mystery'),
        backdrop: backdropFor(animeTrending[0]),
        accent,
      },
      {
        eyebrow: 'Hidden Gems',
        titlePrefix: 'Anime The Algorithm',
        titleAccent: 'Forgot About',
        subtitle:
          'Underrated series and films worth your time, picked from outside the mainstream.',
        cta: 'Browse Hidden Gems',
        icon: <Gem size={15} />,
        onClick: () => navigate('/browse/anime-hidden-gems'),
        backdrop: backdropFor(animeHiddenGems[0] || animeTrending[1]),
        accent,
      },
      {
        eyebrow: 'Now Trending',
        titlePrefix: 'Anime Movies',
        titleAccent: 'Worth Watching',
        subtitle:
          'The most-watched anime films right now, ready whenever you are.',
        cta: 'Browse Anime Movies',
        icon: <Sparkles size={15} />,
        onClick: () => navigate('/browse/anime-movies'),
        backdrop: backdropFor(animeMovies[0] || animeTrending[2]),
        accent,
      },
      {
        eyebrow: 'Stay Organized',
        titlePrefix: 'Build Your',
        titleAccent: 'Watchlist',
        subtitle:
          'Save anything that catches your eye and come back to it whenever you are ready.',
        cta: 'Go to Watchlist',
        icon: <Bookmark size={15} />,
        onClick: () => navigate('/watchlist'),
        backdrop: backdropFor(animeTrending[3]),
        accent,
      },
    ];
  } else {
    slides = [
      {
        eyebrow: 'WatchGrid',
        titlePrefix: 'Discover Your Next',
        titleAccent: 'Obsession',
        subtitle:
          'Trending movies, hidden gems, and TV picks tailored to what you are in the mood for.',
        cta: 'Try Mystery Mode',
        icon: <Shuffle size={15} />,
        onClick: () => navigate('/mystery'),
        backdrop: backdropFor(trending[0]),
        accent,
      },
      {
        eyebrow: 'Binge-Worthy',
        titlePrefix: 'Series Everyone Is',
        titleAccent: 'Talking About',
        subtitle:
          'The TV shows topping the charts right now — from prestige drama to must-watch finales.',
        cta: 'Browse TV Shows',
        icon: <Tv size={15} />,
        onClick: () => navigate('/browse/trending-tv'),
        backdrop: backdropFor(trendingTV[0]),
        accent,
      },
      {
        eyebrow: 'Hidden Gems',
        titlePrefix: 'Films The Algorithm',
        titleAccent: 'Forgot About',
        subtitle:
          'Underrated movies and shows worth your time, picked from outside the mainstream.',
        cta: 'Browse Hidden Gems',
        icon: <Gem size={15} />,
        onClick: () => navigate('/browse/hidden-gems'),
        backdrop: backdropFor(hiddenGems[0] || hiddenGemsTV[0] || trending[1]),
        accent,
      },
      {
        eyebrow: 'Stay Organized',
        titlePrefix: 'Build Your',
        titleAccent: 'Watchlist',
        subtitle:
          'Save anything that catches your eye and come back to it whenever you are ready.',
        cta: 'Go to Watchlist',
        icon: <Bookmark size={15} />,
        onClick: () => navigate('/watchlist'),
        backdrop: backdropFor(trending[2]),
        accent,
      },
    ];
  }

  return (
    <div style={styles.page}>
      <HeroCarousel slides={slides} />

      {isAnime ? (
        <>
          <div style={styles.section}>
            <SectionHeader
              title="Trending Anime"
              icon={<TrendingUp size={16} color={accent} />}
              browseKey="anime-trending"
              accent={accent}
              iconBg={iconBg}
            />
            <div style={styles.scrollRow} className="scroll-hide">
              {animeTrending.slice(0, 8).map(item => (
                <MovieCard key={item.id} movie={item} />
              ))}
            </div>
          </div>

          <div style={styles.divider} />

          <div style={styles.section}>
            <SectionHeader
              title="Anime Movies"
              icon={<Sparkles size={16} color={accent} />}
              browseKey="anime-movies"
              accent={accent}
              iconBg={iconBg}
            />
            <div style={styles.scrollRow} className="scroll-hide">
              {animeMovies.slice(0, 8).map(item => (
                <MovieCard key={item.id} movie={item} />
              ))}
            </div>
          </div>

          <div style={styles.divider} />

          <div style={styles.section}>
            <SectionHeader
              title="Hidden Anime Gems"
              icon={<Gem size={16} color={accent} />}
              browseKey="anime-hidden-gems"
              accent={accent}
              iconBg={iconBg}
            />
            <div style={styles.scrollRow} className="scroll-hide">
              {animeHiddenGems.slice(0, 8).map(item => (
                <MovieCard key={item.id} movie={item} />
              ))}
            </div>
          </div>
        </>
      ) : (
        <>
          <div style={styles.section}>
            <SectionHeader
              title="Trending"
              icon={<TrendingUp size={16} color={accent} />}
              browseKey="trending-movies"
              accent={accent}
              iconBg={iconBg}
            />
            <div style={styles.scrollRow} className="scroll-hide">
              {trending.slice(0, 8).map(i => (
                <MovieCard key={i.id} movie={i} />
              ))}
            </div>
          </div>

          <div style={styles.divider} />

          <div style={styles.section}>
            <SectionHeader
              title="TV Shows"
              icon={<Tv size={16} color={accent} />}
              browseKey="trending-tv"
              accent={accent}
              iconBg={iconBg}
            />
            <div style={styles.scrollRow} className="scroll-hide">
              {trendingTV.slice(0, 8).map(i => (
                <MovieCard key={i.id} movie={i} />
              ))}
            </div>
          </div>

          <div style={styles.divider} />

          <div style={styles.section}>
            <SectionHeader
              title="Hidden Gems"
              icon={<Gem size={16} color={accent} />}
              browseKey="hidden-gems"
              accent={accent}
              iconBg={iconBg}
            />
            <div style={styles.scrollRow} className="scroll-hide">
              {[...hiddenGems, ...hiddenGemsTV].slice(0, 8).map(i => (
                <MovieCard key={i.id} movie={i} />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}