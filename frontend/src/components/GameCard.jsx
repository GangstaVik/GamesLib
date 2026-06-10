import { motion } from 'framer-motion';
import { Star, Plus, Check, Calendar, Monitor, ExternalLink } from 'lucide-react';

function getRatingClass(rating) {
  const r = parseFloat(rating);
  if (r >= 8) return 'rating-high';
  if (r >= 6) return 'rating-mid';
  return 'rating-low';
}

function getPlatformIcons(platforms) {
  if (!platforms) return null;
  const names = platforms.map(p => p.platform?.name || p).slice(0, 4);
  return names.join(', ');
}

export default function GameCard({ game, isInCollection, onAdd, onViewDetails, variant = 'discover' }) {
  const imageUrl = game.background_image || game.image || null;
  const title = game.name || game.title;
  const rating = game.metacritic || game.rating_top || game.rating;
  const releaseDate = game.released || game.release_date;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
      className="glass-card glass-card-hover overflow-hidden group cursor-pointer"
      onClick={() => onViewDetails?.(game)}
    >
      {/* Image */}
      <div className="relative aspect-[16/9] overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-gamer-surface flex items-center justify-center">
            <Monitor className="w-12 h-12 text-gamer-text-muted/30" />
          </div>
        )}
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-gamer-darker via-transparent to-transparent opacity-80" />

        {/* Rating badge */}
        {rating && (
          <div className={`absolute top-3 right-3 rating-badge ${getRatingClass(rating)}`}>
            <Star className="w-3 h-3 mr-1" />
            {rating}
          </div>
        )}

        {/* In-collection badge */}
        {isInCollection && (
          <div className="absolute top-3 left-3 bg-gamer-success/20 border border-gamer-success/40 text-gamer-success rounded-lg px-2 py-1 text-xs font-semibold flex items-center gap-1">
            <Check className="w-3 h-3" />
            In Library
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="text-white font-semibold text-sm mb-2 line-clamp-1 group-hover:text-gamer-purple-light transition-colors">
          {title}
        </h3>

        <div className="flex items-center gap-3 text-xs text-gamer-text-muted mb-3">
          {releaseDate && (
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {new Date(releaseDate).getFullYear()}
            </span>
          )}
          {game.platforms && (
            <span className="truncate">{getPlatformIcons(game.platforms)}</span>
          )}
          {game.platform && !game.platforms && (
            <span className="truncate">{game.platform}</span>
          )}
        </div>

        {/* Genres */}
        {game.genres && game.genres.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {game.genres.slice(0, 3).map((g) => (
              <span
                key={g.id || g}
                className="text-[10px] px-2 py-0.5 rounded-full bg-gamer-purple/10 text-gamer-purple-light border border-gamer-purple/20"
              >
                {g.name || g}
              </span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
          {variant === 'discover' && !isInCollection && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onAdd?.(game)}
              className="btn-gamer flex-1 text-xs justify-center py-2"
            >
              <Plus className="w-3.5 h-3.5" />
              Add to Library
            </motion.button>
          )}
          {variant === 'discover' && isInCollection && (
            <div className="flex-1 text-center text-xs text-gamer-success font-medium py-2">
              ✓ Already in library
            </div>
          )}
          {game.id && (
            <motion.a
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              href={`https://rawg.io/games/${game.slug || game.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost py-2 px-3 text-xs"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </motion.a>
          )}
        </div>
      </div>
    </motion.div>
  );
}
