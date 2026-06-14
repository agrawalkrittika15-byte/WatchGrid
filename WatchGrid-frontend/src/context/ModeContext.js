import React, { createContext, useContext, useState, useEffect } from 'react';

const ModeContext = createContext();

export function ModeProvider({ children }) {
  const [isAnime, setIsAnime] = useState(() => {
    return localStorage.getItem('watchgrid-mode') === 'anime';
  });

  const toggleMode = () => {
    setIsAnime(prev => {
      const next = !prev;
      localStorage.setItem('watchgrid-mode', next ? 'anime' : 'normal');
      return next;
    });
  };

  return (
    <ModeContext.Provider value={{ isAnime, toggleMode }}>
      {children}
    </ModeContext.Provider>
  );
}

export function useMode() {
  return useContext(ModeContext);
}