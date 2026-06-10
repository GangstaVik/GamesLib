import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/Navbar';
import AuthView from './views/AuthView';
import DiscoverView from './views/DiscoverView';
import CollectionView from './views/CollectionView';
import StatsView from './views/StatsView';
import {
  getGames,
  createGame,
  updateGame,
  deleteGame,
  getStats,
  logout as apiLogout,
  isAuthenticated,
} from './services/api';
import './index.css';

// Toast notification component
function Toast({ message, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);

  const colors = {
    success: 'border-gamer-success/40 bg-gamer-success/10 text-gamer-success',
    error: 'border-gamer-danger/40 bg-gamer-danger/10 text-gamer-danger',
    info: 'border-gamer-purple/40 bg-gamer-purple/10 text-gamer-purple-light',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, x: '-50%' }}
      animate={{ opacity: 1, y: 0, x: '-50%' }}
      exit={{ opacity: 0, y: 50, x: '-50%' }}
      className={`fixed bottom-6 left-1/2 z-[200] px-6 py-3 rounded-xl border backdrop-blur-xl text-sm font-medium shadow-xl ${colors[type] || colors.info}`}
    >
      {message}
    </motion.div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [activeView, setActiveView] = useState('discover');
  const [collection, setCollection] = useState([]);
  const [stats, setStats] = useState(null);
  const [toast, setToast] = useState(null);
  const [loaded, setLoaded] = useState(false);

  // Check for existing session on mount
  useEffect(() => {
    if (isAuthenticated()) {
      const stored = localStorage.getItem('gameslib_user');
      if (stored) {
        try { setUser(JSON.parse(stored)); } catch { /* ignore */ }
      }
    }
    setLoaded(true);
  }, []);

  // Fetch collection when user is set
  useEffect(() => {
    if (user) {
      fetchCollection();
      fetchStats();
    } else {
      setCollection([]);
      setStats(null);
    }
  }, [user]);

  async function fetchCollection() {
    try {
      const games = await getGames();
      setCollection(Array.isArray(games) ? games : []);
    } catch (err) {
      console.error('Failed to fetch collection:', err);
      setCollection([]);
    }
  }

  async function fetchStats() {
    try {
      const data = await getStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
      setStats(null);
    }
  }

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, key: Date.now() });
  }, []);

  const handleAuthSuccess = useCallback((userData, token) => {
    setUser(userData);
    localStorage.setItem('gameslib_user', JSON.stringify(userData));
    localStorage.setItem('gameslib_token', token);
    showToast(`Welcome, ${userData.username}!`, 'success');
  }, [showToast]);

  const handleLogout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('gameslib_user');
    apiLogout();
    showToast('Logged out', 'info');
  }, [showToast]);

  const handleAddGame = useCallback(async (rawgGame) => {
    const gameData = {
      title: rawgGame.name || rawgGame.title,
      rating: rawgGame.metacritic
        ? String(Math.round(rawgGame.metacritic / 10))
        : '8',
      release_date: rawgGame.released || rawgGame.release_date || '',
      platform: rawgGame.platforms
        ? (rawgGame.platforms.length > 1
            ? 'Multipiattaforma'
            : (rawgGame.platforms[0]?.platform?.name || 'PC'))
        : (rawgGame.platform || 'PC'),
      cover_image: rawgGame.background_image || '',
      rawg_id: rawgGame.id || null,
      rawg_slug: rawgGame.slug || null,
      comment: '',
      price: '',
    };

    try {
      const created = await createGame(gameData);
      setCollection(prev => [...prev, created]);
      showToast(`"${created.title}" added to your library!`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to add game', 'error');
    }
  }, [showToast]);

  const handleUpdateGame = useCallback(async (id, updates) => {
    try {
      const updated = await updateGame(id, updates);
      setCollection(prev => prev.map(g => g.id === id ? updated : g));
      showToast('Game updated!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update game', 'error');
    }
  }, [showToast]);

  const handleDeleteGame = useCallback(async (id) => {
    const game = collection.find(g => g.id === id);
    try {
      await deleteGame(id);
      setCollection(prev => prev.filter(g => g.id !== id));
      showToast(`"${game?.title || 'Game'}" removed from library`, 'info');
    } catch (err) {
      showToast(err.message || 'Failed to delete game', 'error');
    }
  }, [collection, showToast]);

  // Not loaded yet — show nothing
  if (!loaded) return null;

  // Not authenticated — show auth view
  if (!user) {
    return (
      <>
        <AuthView onAuthSuccess={handleAuthSuccess} />
        <AnimatePresence>
          {toast && <Toast key={toast.key} message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </AnimatePresence>
      </>
    );
  }

  return (
    <>
      <Navbar
        activeView={activeView}
        onNavigate={setActiveView}
        username={user.username}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {activeView === 'discover' && (
            <motion.div
              key="discover"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <DiscoverView collection={collection} onAddGame={handleAddGame} />
            </motion.div>
          )}
          {activeView === 'collection' && (
            <motion.div
              key="collection"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <CollectionView
                collection={collection}
                onUpdateGame={handleUpdateGame}
                onDeleteGame={handleDeleteGame}
              />
            </motion.div>
          )}
          {activeView === 'stats' && (
            <motion.div
              key="stats"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <StatsView collection={collection} stats={stats} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Toast notifications */}
      <AnimatePresence>
        {toast && <Toast key={toast.key} message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </AnimatePresence>
    </>
  );
}
