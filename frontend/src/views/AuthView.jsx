import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gamepad2, User, Lock, Loader2, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { login, register } from '../services/api';

export default function AuthView({ onAuthSuccess }) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim()) {
      setError('Username is required');
      return;
    }
    if (!password) {
      setError('Password is required');
      return;
    }
    if (mode === 'register' && password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const result = mode === 'login'
        ? await login(username.trim(), password)
        : await register(username.trim(), password);
      onAuthSuccess(result.user, result.token);
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setMode(m => m === 'login' ? 'register' : 'login');
    setError('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        {/* Logo header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-gamer-purple to-gamer-neon shadow-lg shadow-gamer-purple/30 mb-4"
          >
            <Gamepad2 className="w-8 h-8 text-white" />
          </motion.div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-gamer-purple-light via-gamer-accent to-gamer-neon bg-clip-text text-transparent">
            GamesLib
          </h1>
          <p className="text-gamer-text-muted mt-2 text-sm">
            {mode === 'login' ? 'Welcome back! Sign in to your library.' : 'Create your account to get started.'}
          </p>
        </div>

        {/* Auth card */}
        <motion.div
          layout
          className="glass-card p-6 sm:p-8"
        >
          {/* Tab switcher */}
          <div className="flex mb-6 bg-gamer-surface rounded-xl p-1">
            <button
              onClick={() => { setMode('login'); setError(''); }}
              className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all cursor-pointer border-none ${
                mode === 'login'
                  ? 'bg-gamer-purple/20 text-gamer-purple-light shadow-sm'
                  : 'text-gamer-text-muted hover:text-white'
              }`}
              style={{ background: mode === 'login' ? 'rgba(124,58,237,0.2)' : 'transparent' }}
            >
              Sign In
            </button>
            <button
              onClick={() => { setMode('register'); setError(''); }}
              className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all cursor-pointer border-none ${
                mode === 'register'
                  ? 'bg-gamer-purple/20 text-gamer-purple-light shadow-sm'
                  : 'text-gamer-text-muted hover:text-white'
              }`}
              style={{ background: mode === 'register' ? 'rgba(124,58,237,0.2)' : 'transparent' }}
            >
              Register
            </button>
          </div>

          {/* Error message */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex items-center gap-2 p-3 mb-4 rounded-xl bg-gamer-danger/10 border border-gamer-danger/30 text-gamer-danger text-sm"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs text-gamer-text-muted mb-1.5 block font-medium">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gamer-text-muted" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  className="input-gamer pl-10"
                  autoComplete="username"
                  autoFocus
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-gamer-text-muted mb-1.5 block font-medium">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gamer-text-muted" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'At least 6 characters' : 'Enter your password'}
                  className="input-gamer pl-10 pr-10"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gamer-text-muted hover:text-white cursor-pointer bg-transparent border-none"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={loading}
              className="btn-gamer w-full justify-center py-3 mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : mode === 'login' ? (
                'Sign In'
              ) : (
                'Create Account'
              )}
            </motion.button>
          </form>

          <p className="text-center text-sm text-gamer-text-muted mt-6">
            {mode === 'login' ? (
              <>Don't have an account?{' '}
                <button onClick={switchMode} className="text-gamer-purple-light hover:text-gamer-accent font-medium cursor-pointer bg-transparent border-none">
                  Register here
                </button>
              </>
            ) : (
              <>Already have an account?{' '}
                <button onClick={switchMode} className="text-gamer-purple-light hover:text-gamer-accent font-medium cursor-pointer bg-transparent border-none">
                  Sign in
                </button>
              </>
            )}
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}
