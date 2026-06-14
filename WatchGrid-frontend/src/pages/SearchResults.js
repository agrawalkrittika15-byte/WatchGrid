import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSearchParams } from "react-router-dom";
import MovieCard from "../components/MovieCard";
import { useMode } from "../context/ModeContext";


const styles = {
  page: {
    padding: "40px",
    maxWidth: "1300px",
    margin: "0 auto",
  },


  title: {
    marginBottom: "30px",
    color: "#E4E4E7",
  },


  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))",
    gap: "20px",
  },
};


export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("query");
  const { isAnime } = useMode();


  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [suggestions, setSuggestions] = useState([]);
  const [similarPicks, setSimilarPicks] = useState([]);
  const [wouldYouRather, setWouldYouRather] = useState([]);


  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      try {
        if (isAnime) {
          // Anime Mode: ONLY use anime search endpoint
          const endpoint = 'http://localhost:5000/api/movies/anime/search';
          const res = await axios.get(
            `${endpoint}?query=${encodeURIComponent(query)}`
          );


          setMovies(res.data);


          // Anime suggestions: ONLY anime results
          setSuggestions(res.data);


          if (res.data.length > 0) {
            const firstMovie = res.data[0];


            if (firstMovie.genre_ids && firstMovie.genre_ids.length > 0) {
              const genreRes = await axios.get(
                `http://localhost:5000/api/movies/anime/genre/${firstMovie.genre_ids[0]}`
              );


              setSimilarPicks(
                genreRes.data
                  .filter(m => m.id !== firstMovie.id)
                  .slice(0, 8)
              );
            }
          }
        } else {
          // General Mode: Fetch both movie and TV search results
          const movieEndpoint = 'http://localhost:5000/api/movies/search';
          const tvEndpoint = 'http://localhost:5000/api/movies/search-tv';
          
          const [movieRes, tvRes] = await Promise.all([
            axios.get(`${movieEndpoint}?query=${encodeURIComponent(query)}`),
            axios.get(`${tvEndpoint}?query=${encodeURIComponent(query)}`)
          ]);


          const movieResults = movieRes.data;
          const tvResults = tvRes.data;


          setMovies([...movieResults, ...tvResults]);


          // General suggestions: movie + TV combined
          setSuggestions([...movieResults, ...tvResults]);


          if (movieResults.length > 0) {
            const firstMovie = movieResults[0];


            if (firstMovie.genre_ids && firstMovie.genre_ids.length > 0) {
              const genreRes = await axios.get(
                `http://localhost:5000/api/movies/genre/${firstMovie.genre_ids[0]}`
              );


              setSimilarPicks(
                genreRes.data
                  .filter(m => m.id !== firstMovie.id)
                  .slice(0, 8)
              );
            }
          }
        }


        if (movies.length === 0) {
          if (isAnime) {
            // Anime Mode fallback: trending anime
            const endpoint = 'http://localhost:5000/api/movies/anime/trending';
            const fallbackRes = await axios.get(endpoint);
            setWouldYouRather(fallbackRes.data.slice(0, 8));
          } else {
            // General Mode fallback: trending movies
            const endpoint = 'http://localhost:5000/api/movies/trending';
            const fallbackRes = await axios.get(endpoint);
            setWouldYouRather(fallbackRes.data.slice(0, 8));
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };


    if (query) fetchResults();
  }, [query, isAnime]);


  if (loading) {
    return (
      <div style={styles.page}>
        <div style={{ textAlign: "center", padding: "120px" }}>
          <h2 style={{ color: '#A1A1AA', marginBottom: '40px' }}>Searching...</h2>
        </div>
        <div style={styles.grid}>
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              style={{
                height: '320px',
                borderRadius: '12px',
                background: '#18181B',
                border: '1px solid #2A2A35',
              }}
            />
          ))}
        </div>
      </div>
    );
  }


  if (!loading && movies.length === 0) {
    return (
      <div style={styles.page}>
        <div
          style={{
            maxWidth: '1000px',
            margin: '0 auto',
            textAlign: 'center',
            paddingTop: '80px',
          }}
        >
          <div
            style={{
              fontSize: '70px',
              marginBottom: '20px',
            }}
          >
            🎬
          </div>


          <h1
            style={{
              fontSize: '48px',
              marginBottom: '12px',
              color: '#E4E4E7',
            }}
          >
            No Matches Found
          </h1>


          <p
            style={{
              fontSize: '18px',
              color: '#A1A1AA',
              marginBottom: '60px',
            }}
          >
            for <span
              style={{
                fontWeight: '700',
                color: '#E4E4E7',
              }}
            >
              "{query}"
            </span>
          </p>


          {wouldYouRather.length > 0 && (
            <>
              <h2
                style={{
                  marginTop: '60px',
                  marginBottom: '24px',
                  fontSize: '32px',
                  fontWeight: '700',
                  color: '#E4E4E7',
                }}
              >
                🤔 Would You Rather?
              </h2>


              <div style={styles.grid}>
                {wouldYouRather.map(movie => (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }


  return (
    <div style={styles.page}>
      <h1 style={styles.title}>
        Search Results for "{query}"
      </h1>


      <div style={styles.grid}>
        {movies.map(movie => (
          <MovieCard
            key={movie.id}
            movie={{
              ...movie,
              mediaType: isAnime ? 'tv' : 'movie'
            }}
          />
        ))}
      </div>


      {similarPicks.length > 0 && (
        <>
          <h2
            style={{
              marginTop: '70px',
              marginBottom: '20px',
              color: '#E4E4E7',
            }}
          >
            ✨ Similar Picks
          </h2>


          <div style={styles.grid}>
            {similarPicks.map(movie => (
              <MovieCard
                key={movie.id}
                movie={movie}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}