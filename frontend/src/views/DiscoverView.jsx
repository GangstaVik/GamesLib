import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, TrendingUp, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import GameCard from '../components/GameCard';
import GameDetailModal from '../components/GameDetailModal';
import { searchGames, getPopularGames } from '../services/rawgApi';

export default function DiscoverView({ collection, onAddGame }) {
  const [query, setQuery] = useState('');
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedGame, setSelectedGame] = useState(null);

  const collectionTitles = collection.map(g => (g.title || g.name || '').toLowerCase());

  const loadPopular = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const data = await getPopularGames(p, 12);
      setGames(data.results || []);
      setTotalPages(Math.ceil((data.count || 0) / 12));
      setPage(p);
    } catch (err) {
      console.error('Failed to load popular games:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPopular();
  }, [loadPopular]);

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!query.trim()) {
      setHasSearched(false);
      loadPopular();
      return;
    }
    setLoading(true);
    setHasSearched(true);
    try {
      const data = await searchGames(query, 1, 12);
      setGames(data.results || []);
      setTotalPages(Math.ceil((data.count || 0) / 12));
      setPage(1);
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = async (newPage) => {
    setLoading(true);
    try {
      const data = hasSearched
        ? await searchGames(query, newPage, 12)
        : await getPopularGames(newPage, 12);
      setGames(data.results || []);
      setPage(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Page change failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const isInCollection = (game) => {
    const name = (game.name || '').toLowerCase();
    return collectionTitles.some(t => t === name || name.includes(t) || t.includes(name));
  };

  return (
    <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <h1 className="text-4xl sm:text-5xl font-bold mb-3">
          <span className="bg-gradient-to-r from-gamer-purple-light via-gamer-accent to-gamer-neon bg-clip-text text-transparent">
            Discover Games
          </span>
        </h1>
        <p className="text-gamer-text-muted text-lg max-w-xl mx-auto">
          Search thousands of games, check out their details, and add them to your personal library.
        </p>
      </motion.div>

      {/* Search Bar */}
      <motion.form
        onSubmit={handleSearch}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="max-w-2xl mx-auto mb-10"
      >
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gamer-text-muted" />
          <input
            type="text"
            placeholder="Search for any game..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="input-gamer pl-12 pr-28 py-4 text-base"
          />
          <button
            type="submit"
            className="btn-gamer absolute right-2 top-1/2 -translate-y-1/2 py-2 px-5"
          >
            Search
          </button>
        </div>
      </motion.form>

      {/* Section Title */}
      <div className="flex items-center gap-2 mb-6">
        <TrendingUp className="w-5 h-5 text-gamer-purple-light" />
        <h2 className="text-xl font-semibold text-white">
          {hasSearched ? `Results for "${query}"` : 'Popular Right Now'}
        </h2>
      </div>

      {/* Games Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-gamer-purple animate-spin" />
        </div>
      ) : games.length === 0 ? (
        <div className="text-center py-20 text-gamer-text-muted">
          <Search className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p>No games found. Try a different search term.</p>
        </div>
      ) : (
        <>
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
          >
            <AnimatePresence mode="popLayout">
              {games.map((game) => (
                <GameCard
                  key={game.id}
                  game={game}
                  isInCollection={isInCollection(game)}
                  onAdd={onAddGame}
                  onViewDetails={setSelectedGame}
                  variant="discover"
                />
              ))}
            </AnimatePresence>
          </motion.div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 mt-10">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1}
                className="btn-ghost disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                Prev
              </motion.button>
              <span className="text-gamer-text-muted text-sm">
                Page <span className="text-white font-semibold">{page}</span> of {Math.min(totalPages, 50)}
              </span>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= Math.min(totalPages, 50)}
                className="btn-ghost disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </motion.button>
            </div>
          )}
        </>
      )}

      {/* Game Detail Modal */}
      <AnimatePresence>
        {selectedGame && (
          <GameDetailModal
            game={selectedGame}
            isInCollection={isInCollection(selectedGame)}
            onClose={() => setSelectedGame(null)}
            onAdd={onAddGame}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
