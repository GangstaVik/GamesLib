import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Library, Search, SortAsc, SortDesc, Star, Trash2, Edit3, Calendar,
  Monitor, Filter, Grid3X3, List, MessageSquare, Save, X
} from 'lucide-react';

function getRatingClass(rating) {
  const r = parseFloat(rating);
  if (r >= 8) return 'rating-high';
  if (r >= 6) return 'rating-mid';
  return 'rating-low';
}

export default function CollectionView({ collection, onUpdateGame, onDeleteGame }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('title');
  const [sortDir, setSortDir] = useState('asc');
  const [viewMode, setViewMode] = useState('grid');
  const [filterPlatform, setFilterPlatform] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [reviewId, setReviewId] = useState(null);
  const [reviewText, setReviewText] = useState('');

  const platforms = useMemo(() => {
    const set = new Set(collection.map(g => g.platform).filter(Boolean));
    return ['all', ...Array.from(set)];
  }, [collection]);

  const filtered = useMemo(() => {
    let result = [...collection];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(g => (g.title || '').toLowerCase().includes(q));
    }
    if (filterPlatform !== 'all') {
      result = result.filter(g => g.platform === filterPlatform);
    }

    result.sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'title') cmp = (a.title || '').localeCompare(b.title || '');
      else if (sortBy === 'rating') cmp = parseFloat(b.rating || 0) - parseFloat(a.rating || 0);
      else if (sortBy === 'date') cmp = new Date(b.release_date || 0) - new Date(a.release_date || 0);
      else if (sortBy === 'added') cmp = new Date(b.added_at || 0) - new Date(a.added_at || 0);
      return sortDir === 'desc' ? -cmp : cmp;
    });

    return result;
  }, [collection, searchQuery, sortBy, sortDir, filterPlatform]);

  const startEdit = (game) => {
    setEditingId(game.id);
    setEditForm({
      title: game.title || '',
      rating: game.rating ?? '',
      release_date: game.release_date || '',
      platform: game.platform || '',
      comment: game.comment || '',
      price: game.price ?? '',
    });
  };

  const saveEdit = () => {
    onUpdateGame(editingId, editForm);
    setEditingId(null);
  };

  const startReview = (game) => {
    setReviewId(game.id);
    setReviewText(game.comment || '');
  };

  const saveReview = () => {
    onUpdateGame(reviewId, { comment: reviewText });
    setReviewId(null);
  };

  return (
    <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h1 className="text-4xl sm:text-5xl font-bold mb-3">
          <span className="bg-gradient-to-r from-gamer-purple-light via-gamer-accent to-gamer-neon bg-clip-text text-transparent">
            My Collection
          </span>
        </h1>
        <p className="text-gamer-text-muted text-lg">
          {collection.length} game{collection.length !== 1 ? 's' : ''} in your library
        </p>
      </motion.div>

      {/* Toolbar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-4 mb-6 flex flex-wrap gap-3 items-center"
      >
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gamer-text-muted" />
          <input
            type="text"
            placeholder="Filter games..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-gamer pl-10 py-2 text-sm"
          />
        </div>

        {/* Platform filter */}
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gamer-text-muted pointer-events-none" />
          <select
            value={filterPlatform}
            onChange={(e) => setFilterPlatform(e.target.value)}
            className="input-gamer pl-10 pr-8 py-2 text-sm appearance-none cursor-pointer"
          >
            {platforms.map(p => (
              <option key={p} value={p}>{p === 'all' ? 'All Platforms' : p}</option>
            ))}
          </select>
        </div>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="input-gamer py-2 text-sm appearance-none cursor-pointer w-36"
        >
          <option value="title">Sort: Title</option>
          <option value="rating">Sort: Rating</option>
          <option value="date">Sort: Release Date</option>
          <option value="added">Sort: Date Added</option>
        </select>

        <button
          onClick={() => setSortDir(d => d === 'asc' ? 'desc' : 'asc')}
          className="btn-ghost py-2 px-3"
        >
          {sortDir === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />}
        </button>

        {/* View toggle */}
        <div className="flex border border-gamer-border rounded-lg overflow-hidden">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 transition-colors cursor-pointer border-none ${viewMode === 'grid' ? 'bg-gamer-purple/20 text-gamer-purple-light' : 'text-gamer-text-muted hover:text-white'}`}
            style={{ background: viewMode === 'grid' ? 'rgba(124,58,237,0.2)' : 'transparent' }}
          >
            <Grid3X3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 transition-colors cursor-pointer border-none ${viewMode === 'list' ? 'bg-gamer-purple/20 text-gamer-purple-light' : 'text-gamer-text-muted hover:text-white'}`}
            style={{ background: viewMode === 'list' ? 'rgba(124,58,237,0.2)' : 'transparent' }}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </motion.div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20"
        >
          <Library className="w-16 h-16 mx-auto mb-4 text-gamer-text-muted/30" />
          <p className="text-gamer-text-muted text-lg mb-2">
            {collection.length === 0 ? 'Your library is empty' : 'No games match your filter'}
          </p>
          <p className="text-gamer-text-muted/60 text-sm">
            {collection.length === 0 ? 'Head to Discover to find games to add!' : 'Try adjusting your search or filters.'}
          </p>
        </motion.div>
      )}

      {/* Grid View */}
      {viewMode === 'grid' && filtered.length > 0 && (
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          <AnimatePresence mode="popLayout">
            {filtered.map((game) => (
              <motion.div
                key={game.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-card glass-card-hover overflow-hidden group"
              >
                {/* Cover placeholder with gradient */}
                <div className="aspect-[16/9] bg-gradient-to-br from-gamer-purple/20 to-gamer-neon/10 flex items-center justify-center relative overflow-hidden">
                  {game.cover_image ? (
                    <img src={game.cover_image} alt={game.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center">
                      <Monitor className="w-10 h-10 text-gamer-purple/40 mx-auto mb-2" />
                      <span className="text-xs text-gamer-text-muted/50">No cover</span>
                    </div>
                  )}
                  {/* Rating */}
                  <div className={`absolute top-3 right-3 rating-badge ${getRatingClass(game.rating)}`}>
                    <Star className="w-3 h-3 mr-1" /> {game.rating}
                  </div>
                </div>

                <div className="p-4">
                  <h3 className="text-white font-semibold text-sm mb-2 line-clamp-1">{game.title}</h3>
                  <div className="flex items-center gap-3 text-xs text-gamer-text-muted mb-3">
                    {game.release_date && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(game.release_date).getFullYear()}
                      </span>
                    )}
                    <span className="flex items-center gap-1 truncate">
                      <Monitor className="w-3 h-3" />
                      {game.platform}
                    </span>
                  </div>

                  {game.comment && (
                    <p className="text-xs text-gamer-text-muted/70 mb-3 line-clamp-2 italic">"{game.comment}"</p>
                  )}

                  {game.price && (
                    <p className="text-xs text-gamer-accent font-semibold mb-3">€{parseFloat(game.price).toFixed(2)}</p>
                  )}

                  <div className="flex gap-2">
                    <button onClick={() => startEdit(game)} className="btn-ghost flex-1 py-1.5 text-xs justify-center">
                      <Edit3 className="w-3 h-3" /> Edit
                    </button>
                    <button onClick={() => startReview(game)} className="btn-ghost py-1.5 px-2 text-xs">
                      <MessageSquare className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => onDeleteGame(game.id)}
                      className="btn-ghost py-1.5 px-2 text-xs text-gamer-danger hover:border-gamer-danger/50"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* List View */}
      {viewMode === 'list' && filtered.length > 0 && (
        <div className="glass-card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gamer-border">
                <th className="text-left p-4 text-gamer-text-muted font-medium">Title</th>
                <th className="text-left p-4 text-gamer-text-muted font-medium hidden sm:table-cell">Platform</th>
                <th className="text-center p-4 text-gamer-text-muted font-medium">Rating</th>
                <th className="text-left p-4 text-gamer-text-muted font-medium hidden md:table-cell">Released</th>
                <th className="text-left p-4 text-gamer-text-muted font-medium hidden lg:table-cell">Price</th>
                <th className="text-right p-4 text-gamer-text-muted font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filtered.map((game) => (
                  <motion.tr
                    key={game.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="border-b border-gamer-border/50 hover:bg-gamer-purple/5 transition-colors"
                  >
                    <td className="p-4">
                      <span className="text-white font-medium">{game.title}</span>
                      {game.comment && (
                        <p className="text-xs text-gamer-text-muted/60 mt-0.5 italic line-clamp-1">"{game.comment}"</p>
                      )}
                    </td>
                    <td className="p-4 text-gamer-text-muted hidden sm:table-cell">{game.platform}</td>
                    <td className="p-4 text-center">
                      <span className={`rating-badge text-xs ${getRatingClass(game.rating)}`}>
                        {game.rating}
                      </span>
                    </td>
                    <td className="p-4 text-gamer-text-muted hidden md:table-cell">
                      {game.release_date ? new Date(game.release_date).toLocaleDateString() : '—'}
                    </td>
                    <td className="p-4 text-gamer-accent hidden lg:table-cell">
                      {game.price ? `€${parseFloat(game.price).toFixed(2)}` : '—'}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex gap-1 justify-end">
                        <button onClick={() => startEdit(game)} className="btn-ghost py-1 px-2 text-xs">
                          <Edit3 className="w-3 h-3" />
                        </button>
                        <button onClick={() => startReview(game)} className="btn-ghost py-1 px-2 text-xs">
                          <MessageSquare className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => onDeleteGame(game.id)}
                          className="btn-ghost py-1 px-2 text-xs text-gamer-danger hover:border-gamer-danger/50"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Modal */}
      <AnimatePresence>
        {editingId !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            onClick={() => setEditingId(null)}
          >
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="glass-card p-6 w-full max-w-md relative z-10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-white">Edit Game</h3>
                <button onClick={() => setEditingId(null)} className="text-gamer-text-muted hover:text-white cursor-pointer bg-transparent border-none">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs text-gamer-text-muted mb-1 block">Title</label>
                  <input
                    className="input-gamer"
                    value={editForm.title}
                    onChange={(e) => setEditForm(f => ({ ...f, title: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gamer-text-muted mb-1 block">Rating (1-10)</label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      step="0.5"
                      className="input-gamer"
                      value={editForm.rating}
                      onChange={(e) => setEditForm(f => ({ ...f, rating: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gamer-text-muted mb-1 block">Price (€)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className="input-gamer"
                      value={editForm.price}
                      onChange={(e) => setEditForm(f => ({ ...f, price: e.target.value }))}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-gamer-text-muted mb-1 block">Release Date</label>
                  <input
                    type="date"
                    className="input-gamer"
                    value={editForm.release_date}
                    onChange={(e) => setEditForm(f => ({ ...f, release_date: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="text-xs text-gamer-text-muted mb-1 block">Platform</label>
                  <select
                    className="input-gamer appearance-none cursor-pointer"
                    value={editForm.platform}
                    onChange={(e) => setEditForm(f => ({ ...f, platform: e.target.value }))}
                  >
                    <option value="PC">PC</option>
                    <option value="PlayStation 5">PS5</option>
                    <option value="PlayStation 4">PS4</option>
                    <option value="Xbox Series X/S">Xbox X/S</option>
                    <option value="Xbox One">Xbox One</option>
                    <option value="Nintendo Switch">Nintendo Switch</option>
                    <option value="Multipiattaforma">Multiplatform</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gamer-text-muted mb-1 block">Comment / Review</label>
                  <textarea
                    className="input-gamer resize-none"
                    rows={3}
                    value={editForm.comment}
                    onChange={(e) => setEditForm(f => ({ ...f, comment: e.target.value }))}
                    placeholder="Your thoughts on this game..."
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={() => setEditingId(null)} className="btn-ghost flex-1 justify-center">
                  Cancel
                </button>
                <button onClick={saveEdit} className="btn-gamer flex-1 justify-center">
                  <Save className="w-4 h-4" /> Save Changes
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Review Modal */}
      <AnimatePresence>
        {reviewId !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            onClick={() => setReviewId(null)}
          >
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="glass-card p-6 w-full max-w-md relative z-10"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-gamer-purple-light" />
                Review / Comment
              </h3>
              <textarea
                className="input-gamer resize-none mb-4"
                rows={5}
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="What did you think about this game? Was it worth the money? What did you love or hate?"
              />
              <div className="flex gap-3">
                <button onClick={() => setReviewId(null)} className="btn-ghost flex-1 justify-center">Cancel</button>
                <button onClick={saveReview} className="btn-gamer flex-1 justify-center">
                  <Save className="w-4 h-4" /> Save Review
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
