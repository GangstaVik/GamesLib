import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Calendar, Monitor, Tag, ExternalLink, Plus, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { getGameDetails, getGameScreenshots } from '../services/rawgApi';

export default function GameDetailModal({ game, isInCollection, onClose, onAdd }) {
  const [details, setDetails] = useState(null);
  const [screenshots, setScreenshots] = useState([]);
  const [currentScreenshot, setCurrentScreenshot] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!game?.id) {
      setDetails(game);
      setLoading(false);
      return;
    }

    async function load() {
      try {
        const [d, s] = await Promise.all([
          getGameDetails(game.id),
          getGameScreenshots(game.id),
        ]);
        setDetails(d);
        setScreenshots(s.results || []);
      } catch (err) {
        console.error('Failed to load game details:', err);
        setDetails(game);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [game]);

  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const allImages = [
    details?.background_image,
    ...(screenshots.map(s => s.image) || []),
  ].filter(Boolean);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="relative glass-card w-full max-w-3xl max-h-[85vh] overflow-y-auto z-10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-black/50 border border-gamer-border flex items-center justify-center text-gamer-text-muted hover:text-white hover:border-gamer-purple transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-2 border-gamer-purple border-t-transparent rounded-full animate-spin" />
          </div>
        ) : details ? (
          <>
            {/* Screenshot Carousel */}
            {allImages.length > 0 && (
              <div className="relative aspect-video overflow-hidden rounded-t-2xl">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentScreenshot}
                    src={allImages[currentScreenshot]}
                    alt={details.name}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="w-full h-full object-cover"
                  />
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-t from-gamer-darker via-transparent to-transparent" />

                {allImages.length > 1 && (
                  <>
                    <button
                      onClick={() => setCurrentScreenshot((c) => (c - 1 + allImages.length) % allImages.length)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 border border-gamer-border flex items-center justify-center text-white hover:bg-black/70 cursor-pointer transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setCurrentScreenshot((c) => (c + 1) % allImages.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 border border-gamer-border flex items-center justify-center text-white hover:bg-black/70 cursor-pointer transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    {/* Dots */}
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                      {allImages.slice(0, 8).map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setCurrentScreenshot(i)}
                          className={`w-2 h-2 rounded-full transition-all cursor-pointer border-none ${
                            i === currentScreenshot
                              ? 'bg-gamer-purple w-6'
                              : 'bg-white/30 hover:bg-white/50'
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Content */}
            <div className="p-6">
              <h2 className="text-2xl font-bold text-white mb-2">{details.name}</h2>

              {/* Meta row */}
              <div className="flex flex-wrap items-center gap-3 mb-4 text-sm text-gamer-text-muted">
                {details.released && (
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {details.released}
                  </span>
                )}
                {details.metacritic && (
                  <span className={`rating-badge text-xs ${details.metacritic >= 80 ? 'rating-high' : details.metacritic >= 60 ? 'rating-mid' : 'rating-low'}`}>
                    <Star className="w-3 h-3 mr-1" />
                    {details.metacritic}
                  </span>
                )}
                {details.playtime > 0 && (
                  <span className="flex items-center gap-1">
                    🕐 {details.playtime}h avg
                  </span>
                )}
              </div>

              {/* Genres */}
              {details.genres?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {details.genres.map((g) => (
                    <span key={g.id} className="text-xs px-3 py-1 rounded-full bg-gamer-purple/10 text-gamer-purple-light border border-gamer-purple/20 flex items-center gap-1">
                      <Tag className="w-3 h-3" />
                      {g.name}
                    </span>
                  ))}
                </div>
              )}

              {/* Platforms */}
              {details.platforms?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {details.platforms.map((p) => (
                    <span key={p.platform.id} className="text-xs px-3 py-1 rounded-full bg-gamer-surface text-gamer-text-muted border border-gamer-border flex items-center gap-1">
                      <Monitor className="w-3 h-3" />
                      {p.platform.name}
                    </span>
                  ))}
                </div>
              )}

              {/* Description */}
              {details.description_raw && (
                <div className="mb-6">
                  <p className="text-sm text-gamer-text-muted leading-relaxed line-clamp-6">
                    {details.description_raw}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3">
                {!isInCollection ? (
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      onAdd?.(details);
                      onClose();
                    }}
                    className="btn-gamer flex-1 justify-center"
                  >
                    <Plus className="w-4 h-4" />
                    Add to Library
                  </motion.button>
                ) : (
                  <div className="flex-1 text-center py-3 text-gamer-success font-medium flex items-center justify-center gap-2">
                    <Check className="w-4 h-4" />
                    Already in your library
                  </div>
                )}
                {details.slug && (
                  <motion.a
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    href={`https://rawg.io/games/${details.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost"
                  >
                    <ExternalLink className="w-4 h-4" />
                    RAWG
                  </motion.a>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="p-6 text-center text-gamer-text-muted">Failed to load game details.</div>
        )}
      </motion.div>
    </motion.div>
  );
}
