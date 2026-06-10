import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gamepad2, Search, Library, BarChart3, Menu, X, LogOut, User } from 'lucide-react';

const navItems = [
  { id: 'discover', label: 'Discover', icon: Search },
  { id: 'collection', label: 'My Collection', icon: Library },
  { id: 'stats', label: 'Stats', icon: BarChart3 },
];

export default function Navbar({ activeView, onNavigate, username, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close user menu on click outside
  useEffect(() => {
    if (!userMenuOpen) return;
    const handler = () => setUserMenuOpen(false);
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, [userMenuOpen]);

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 30 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-gamer-darker/90 backdrop-blur-xl border-b border-gamer-border shadow-lg shadow-black/20'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <motion.div
            className="flex items-center gap-3 cursor-pointer"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onNavigate('discover')}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gamer-purple to-gamer-neon flex items-center justify-center shadow-lg shadow-gamer-purple/30">
              <Gamepad2 className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-gamer-purple-light to-gamer-neon bg-clip-text text-transparent">
              GamesLib
            </span>
          </motion.div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <motion.button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer border-none ${
                    isActive
                      ? 'text-white'
                      : 'text-gamer-text-muted hover:text-gamer-text'
                  }`}
                  style={{ background: 'transparent' }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-gamer-purple/20 border border-gamer-purple/40 rounded-xl"
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}
                  <Icon className="w-4 h-4 relative z-10" />
                  <span className="relative z-10">{item.label}</span>
                </motion.button>
              );
            })}

            {/* User menu */}
            {username && (
              <div className="relative ml-3">
                <button
                  onClick={(e) => { e.stopPropagation(); setUserMenuOpen(!userMenuOpen); }}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-gamer-text-muted hover:text-white hover:bg-gamer-surface/50 transition-colors cursor-pointer border-none bg-transparent"
                >
                  <div className="w-7 h-7 rounded-lg bg-gamer-purple/20 border border-gamer-purple/30 flex items-center justify-center">
                    <User className="w-3.5 h-3.5 text-gamer-purple-light" />
                  </div>
                  <span className="hidden lg:inline">{username}</span>
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="absolute right-0 mt-2 w-48 glass-card p-1.5 shadow-xl"
                    >
                      <div className="px-3 py-2 text-xs text-gamer-text-muted border-b border-gamer-border/50 mb-1 lg:hidden">
                        {username}
                      </div>
                      <button
                        onClick={onLogout}
                        className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm text-gamer-text-muted hover:text-gamer-danger hover:bg-gamer-danger/10 transition-colors cursor-pointer border-none bg-transparent"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden text-gamer-text-muted hover:text-white bg-transparent border-none cursor-pointer"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-gamer-darker/95 backdrop-blur-xl border-b border-gamer-border"
          >
            <div className="px-4 py-3 space-y-1">
              {username && (
                <div className="flex items-center gap-2 px-4 py-2 text-sm text-gamer-text-muted border-b border-gamer-border/50 mb-2">
                  <User className="w-4 h-4 text-gamer-purple-light" />
                  {username}
                </div>
              )}
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onNavigate(item.id);
                      setMobileOpen(false);
                    }}
                    className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer border-none ${
                      isActive
                        ? 'bg-gamer-purple/20 text-white'
                        : 'text-gamer-text-muted hover:text-white hover:bg-gamer-surface'
                    }`}
                    style={{ background: isActive ? 'rgba(124,58,237,0.2)' : 'transparent' }}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
              {username && (
                <button
                  onClick={() => { onLogout(); setMobileOpen(false); }}
                  className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm text-gamer-text-muted hover:text-gamer-danger hover:bg-gamer-danger/10 transition-colors cursor-pointer border-none bg-transparent"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
