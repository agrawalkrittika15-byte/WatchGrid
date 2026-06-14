import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import axios from 'axios';
import {
  ArrowLeft,
  Flame,
  Tv,
  Gem,
  Sparkles,
  Clapperboard,
  Film,
  LayoutGrid,
} from 'lucide-react';

const styles = {
  page: { padding: '40px', maxWidth: '1300px', margin: '0 auto' },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '8px',
    flexWrap: 'wrap',
  },
  backBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    background: 'transparent',
    border: '1px solid #2A2A35',
    borderRadius: '10px',
    color: '#A1A1AA',
    padding: '8px 16px',
    fontFamily: 'Poppins, sans-serif',
    fontSize: '13px',
    cursor: 'pointer',
    transition: '0.2s',
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  count: {
    color: '#52525B',
    fontSize: '14px',
    fontWeight: '400',
    marginLeft: '4px',
  },
  filterRow: {
    display: 'flex',
    gap: '8px',
    margin: '24px 0 30px',
    flexWrap: 'wrap',
  },
  filterBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '7px 18px',
    borderRadius: '20px',
    border: '1px solid #2A2A35',
    background: 'transparent',
    color: '#A1A1AA',
    fontFamily: 'Poppins, sans-serif',
    fontSize: '13px',
    cursor: 'pointer',
    transition: '0.2s',
  },
  filterBtnActive: {
    background: 'rgba(168,85,247,0.15)',
    border: '1px solid #A855F7',
    color: '#A855F7',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
    gap: '20px',
    marginTop: '30px',
  },
};

const SECTION_META = {
  'trending-movies': { label: 'Trending Movies', icon: Flame },
  'trending-tv': { label: 'Trending TV Series', icon: Tv },
  'hidden-gems': { label: 'Hidden Gems', icon: Gem },
  'trending-mix': { label: 'Trending Now', icon: Flame },
  'anime-trending': { label: 'Trending Anime', icon: Sparkles },
  'anime-movies': { label: 'Anime Movies', icon: Clapperboard },
  'anime-hidden-gems': { label: 'Hidden Anime Gems', icon: Gem },
};

const FILTERS = [
  { key: 'all', label: 'All', icon: LayoutGrid },
  { key: 'movies', label: 'Movies', icon: Film },
  { key: 'tv', label: 'TV Series', icon: Tv },
];

export default function Browse() {
  const { section } = useParams();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        let combined = [];

        if (section === 'trending-movies') {
          const res = await axios.get('http://localhost:5000/api/movies/trending');
          combined = res.data.map(m => ({ ...m, mediaType: 'movie' }));

        } else if (section === 'trending-tv') {
          const res = await axios.get('http://localhost:5000/api/movies/trending-tv');
          combined = res.data.map(m => ({ ...m, title: m.name, mediaType: 'tv' }));

        } else if (section === 'trending-mix') {
          const [moviesRes, tvRes] = await Promise.all([
            axios.get('http://localhost:5000/api/movies/trending'),
            axios.get('http://localhost:5000/api/movies/trending-tv'),
          ]);
          combined = [
            ...moviesRes.data.map(m => ({ ...m, mediaType: 'movie' })),
            ...tvRes.data.map(t => ({ ...t, title: t.name, mediaType: 'tv' })),
          ].sort(() => Math.random() - 0.5);

        } else if (section === 'hidden-gems') {
          const [moviesRes, tvRes] = await Promise.all([
            axios.get('http://localhost:5000/api/movies/hidden-gems'),
            axios.get('http://localhost:5000/api/movies/hidden-gems-tv'),
          ]);

          combined = [
            ...moviesRes.data.map(m => ({ ...m, mediaType: 'movie' })),
            ...tvRes.data.map(t => ({ ...t, title: t.name || t.title, mediaType: 'tv' })),
          ].sort(() => Math.random() - 0.5);

        } else if (section === 'anime-trending') {
          const res = await axios.get('http://localhost:5000/api/movies/anime/trending');
          combined = res.data;

        } else if (section === 'anime-movies') {
          const res = await axios.get('http://localhost:5000/api/movies/anime/movies');
          combined = res.data;

        } else if (section === 'anime-hidden-gems') {
          const res = await axios.get('http://localhost:5000/api/movies/anime/hidden-gems');
          combined = res.data;
        }

        setItems(combined);
        setFiltered(combined);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [section]);

  const handleFilter = (type) => {
    setFilter(type);
    if (type === 'all') {
      setFiltered(items);
    } else if (type === 'movies') {
      setFiltered(items.filter(i => i.mediaType === 'movie'));
    } else {
      setFiltered(items.filter(i => i.mediaType === 'tv'));
    }
  };

  const showFilters = section === 'trending-mix' || section === 'hidden-gems';

  const meta = SECTION_META[section] || { label: 'Browse', icon: LayoutGrid };
  const SectionIcon = meta.icon;

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '80px', color: '#A1A1AA' }}>
      Loading...
    </div>
  );

  return (
    <div style={styles.page}>

      {/* HEADER */}
      <div style={styles.header}>
        <button
          style={styles.backBtn}
          onClick={() => navigate(-1)}
          onMouseEnter={(e) => e.currentTarget.style.borderColor = '#A855F7'}
          onMouseLeave={(e) => e.currentTarget.style.borderColor = '#2A2A35'}
        >
          <ArrowLeft size={15} />
          Back
        </button>
        <div style={styles.titleRow}>
          <SectionIcon size={22} color="#A855F7" />
          <h1 className="section-title" style={{ margin: 0 }}>
            {meta.label}
            <span style={styles.count}>{filtered.length} titles</span>
          </h1>
        </div>
      </div>

      {/* FILTERS */}
      {showFilters && (
        <div style={styles.filterRow}>
          {FILTERS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              style={{
                ...styles.filterBtn,
                ...(filter === key ? styles.filterBtnActive : {})
              }}
              onClick={() => handleFilter(key)}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>
      )}

      {/* GRID */}
      <div style={styles.grid}>
        {filtered.map((item, index) => (
          <MovieCard key={`${item.id}-${index}`} movie={item} />
        ))}
      </div>

    </div>
  );
}