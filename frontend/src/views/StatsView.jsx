import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3, Gamepad2, Star, DollarSign, Calendar, TrendingUp,
  Award, Monitor, Flame, Heart
} from 'lucide-react';

function StatCard({ icon: Icon, label, value, subtext, gradient, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="glass-card p-5 relative overflow-hidden"
    >
      <div className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-3xl opacity-20 ${gradient}`} />
      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-xs text-gamer-text-muted uppercase tracking-wider mb-1">{label}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
          {subtext && <p className="text-xs text-gamer-text-muted mt-1">{subtext}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${gradient}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
    </motion.div>
  );
}

function RatingBar({ label, count, total, color }) {
  const pct = total > 0 ? (count / total) * 100 : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-gamer-text-muted w-16 text-right">{label}</span>
      <div className="flex-1 h-2 bg-gamer-surface rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className={`h-full rounded-full ${color}`}
        />
      </div>
      <span className="text-xs text-gamer-text-muted w-8">{count}</span>
    </div>
  );
}

export default function StatsView({ collection, stats }) {
  const details = useMemo(() => {
    const games = collection;
    const total = games.length;

    if (total === 0) return null;

    const ratings = games.map(g => parseFloat(g.rating || 0));
    const avgRating = (ratings.reduce((a, b) => a + b, 0) / total).toFixed(1);

    const prices = games.filter(g => g.price).map(g => parseFloat(g.price));
    const totalSpent = prices.reduce((a, b) => a + b, 0);
    const avgPrice = prices.length > 0 ? (totalSpent / prices.length).toFixed(2) : 0;

    // Platform distribution
    const platformCounts = {};
    games.forEach(g => {
      const p = g.platform || 'Unknown';
      platformCounts[p] = (platformCounts[p] || 0) + 1;
    });
    const topPlatform = Object.entries(platformCounts).sort((a, b) => b[1] - a[1])[0];

    // Rating distribution
    const ratingDist = { '9-10': 0, '7-8': 0, '5-6': 0, '<5': 0 };
    ratings.forEach(r => {
      if (r >= 9) ratingDist['9-10']++;
      else if (r >= 7) ratingDist['7-8']++;
      else if (r >= 5) ratingDist['5-6']++;
      else ratingDist['<5']++;
    });

    // Top rated
    const topRated = [...games].sort((a, b) => parseFloat(b.rating || 0) - parseFloat(a.rating || 0)).slice(0, 5);

    // Year distribution
    const yearCounts = {};
    games.forEach(g => {
      if (g.release_date) {
        const year = new Date(g.release_date).getFullYear();
        yearCounts[year] = (yearCounts[year] || 0) + 1;
      }
    });
    const peakYear = Object.entries(yearCounts).sort((a, b) => b[1] - a[1])[0];

    // Most recent
    const mostRecent = [...games]
      .filter(g => g.added_at)
      .sort((a, b) => new Date(b.added_at) - new Date(a.added_at))
      .slice(0, 3);

    const gamesWithReviews = games.filter(g => g.comment).length;

    return {
      total,
      avgRating,
      totalSpent,
      avgPrice,
      platformCounts,
      topPlatform,
      ratingDist,
      topRated,
      yearCounts,
      peakYear,
      mostRecent,
      gamesWithReviews,
      priceCount: prices.length,
    };
  }, [collection]);

  // Use API stats where available (authoritative server data), fall back to client-computed
  const displayTotal = stats?.total_games ?? details?.total ?? 0;
  const displayAvgRating = stats?.avg_rating ?? details?.avgRating ?? null;
  const displayTotalSpent = stats?.total_spent ?? details?.totalSpent ?? 0;
  const hasData = details !== null;

  if (!hasData) {
    return (
      <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <BarChart3 className="w-16 h-16 mx-auto mb-4 text-gamer-text-muted/30" />
          <p className="text-gamer-text-muted text-lg">No data yet. Add some games to see your stats!</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <h1 className="text-4xl sm:text-5xl font-bold mb-3">
          <span className="bg-gradient-to-r from-gamer-purple-light via-gamer-accent to-gamer-neon bg-clip-text text-transparent">
            Library Stats
          </span>
        </h1>
        <p className="text-gamer-text-muted text-lg">A breakdown of your gaming life</p>
      </motion.div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Gamepad2} label="Total Games" value={displayTotal} gradient="bg-gradient-to-br from-gamer-purple to-gamer-neon" delay={0} />
        <StatCard icon={Star} label="Avg Rating" value={displayAvgRating ? `${displayAvgRating}/10` : '—'} subtext={displayAvgRating ? `${details.ratingDist['9-10']} masterpieces` : 'Rate games to see'} gradient="bg-gradient-to-br from-yellow-500 to-orange-500" delay={0.05} />
        <StatCard icon={DollarSign} label="Total Spent" value={`€${displayTotalSpent.toFixed(2)}`} subtext={details.priceCount > 0 ? `€${details.avgPrice} avg per game` : `${details.priceCount} games priced`} gradient="bg-gradient-to-br from-green-500 to-emerald-500" delay={0.1} />
        <StatCard icon={Monitor} label="Top Platform" value={details.topPlatform?.[0] || '—'} subtext={details.topPlatform ? `${details.topPlatform[1]} games` : ''} gradient="bg-gradient-to-br from-blue-500 to-cyan-500" delay={0.15} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Rating Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6"
        >
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-gamer-purple-light" />
            Rating Distribution
          </h3>
          <div className="space-y-3">
            <RatingBar label="9-10 ★" count={details.ratingDist['9-10']} total={details.total} color="bg-gradient-to-r from-green-500 to-emerald-400" />
            <RatingBar label="7-8 ★" count={details.ratingDist['7-8']} total={details.total} color="bg-gradient-to-r from-yellow-500 to-amber-400" />
            <RatingBar label="5-6 ★" count={details.ratingDist['5-6']} total={details.total} color="bg-gradient-to-r from-orange-500 to-red-400" />
            <RatingBar label="< 5 ★" count={details.ratingDist['<5']} total={details.total} color="bg-gradient-to-r from-red-600 to-red-400" />
          </div>
        </motion.div>

        {/* Platform Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="glass-card p-6"
        >
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <Monitor className="w-5 h-5 text-gamer-purple-light" />
            Platform Breakdown
          </h3>
          <div className="space-y-3">
            {Object.entries(details.platformCounts)
              .sort((a, b) => b[1] - a[1])
              .map(([platform, count]) => (
                <RatingBar
                  key={platform}
                  label={platform}
                  count={count}
                  total={details.total}
                  color="bg-gradient-to-r from-gamer-purple to-gamer-accent"
                />
              ))}
          </div>
        </motion.div>

        {/* Top Rated Games */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-yellow-400" />
            Top Rated in Your Library
          </h3>
          <div className="space-y-3">
            {details.topRated.map((game, i) => (
              <div key={game.id || i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gamer-purple/5 transition-colors">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  i === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                  i === 1 ? 'bg-gray-400/20 text-gray-300' :
                  i === 2 ? 'bg-amber-600/20 text-amber-500' :
                  'bg-gamer-surface text-gamer-text-muted'
                }`}>{i + 1}</span>
                <span className="flex-1 text-sm text-white truncate">{game.title}</span>
                <span className={`rating-badge text-xs ${parseFloat(game.rating) >= 8 ? 'rating-high' : parseFloat(game.rating) >= 6 ? 'rating-mid' : 'rating-low'}`}>
                  {game.rating}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Fun Facts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="glass-card p-6"
        >
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-400" />
            Quick Facts
          </h3>
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-gamer-surface/50">
              <Calendar className="w-5 h-5 text-gamer-purple-light shrink-0" />
              <div>
                <p className="text-sm text-white">Peak gaming year</p>
                <p className="text-xs text-gamer-text-muted">
                  {details.peakYear ? `${details.peakYear[0]} with ${details.peakYear[1]} titles` : 'No release date data'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-gamer-surface/50">
              <Heart className="w-5 h-5 text-pink-400 shrink-0" />
              <div>
                <p className="text-sm text-white">Games reviewed</p>
                <p className="text-xs text-gamer-text-muted">{details.gamesWithReviews} out of {details.total} have your personal reviews</p>
              </div>
            </div>
            {details.priceCount > 0 && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-gamer-surface/50">
                <DollarSign className="w-5 h-5 text-green-400 shrink-0" />
                <div>
                  <p className="text-sm text-white">Cost per hour?</p>
                  <p className="text-xs text-gamer-text-muted">
                    You've tracked prices for {details.priceCount} game{details.priceCount !== 1 ? 's' : ''}. Add prices to more games to improve this stat!
                  </p>
                </div>
              </div>
            )}
            {details.mostRecent.length > 0 && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-gamer-surface/50">
                <TrendingUp className="w-5 h-5 text-cyan-400 shrink-0" />
                <div>
                  <p className="text-sm text-white">Latest addition</p>
                  <p className="text-xs text-gamer-text-muted">{details.mostRecent[0].title}</p>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
