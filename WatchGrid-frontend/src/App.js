import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import { useMode } from './context/ModeContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Watchlist from './pages/Watchlist';
import Profile from './pages/Profile';
import MysteryMode from './pages/MysteryMode';
import MovieDetails from './pages/MovieDetails';
import TVDetails from './pages/TVDetails';
import Browse from './pages/Browse';
import SearchResults from './pages/SearchResults';

function AppContent() {
  const { isAnime } = useMode();

  useEffect(() => {
    if (isAnime) {
      document.body.classList.add('anime-mode');
    } else {
      document.body.classList.remove('anime-mode');
    }
  }, [isAnime]);

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/watchlist" element={<Watchlist />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/mystery" element={<MysteryMode />} />
        <Route path="/movie/:movieId" element={<MovieDetails />} />
        <Route path="/tv/:tvId" element={<TVDetails />} />
        <Route path="/browse/:section" element={<Browse />} />
        <Route path="/search" element={<SearchResults />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;