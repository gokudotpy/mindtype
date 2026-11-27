import React, { useState, useEffect } from 'react';
import {
  X,
  LogIn,
  UserPlus,
  LogOut,
  Trophy,
  Sparkles,
  User,
  AlertCircle,
  Zap,
  Award,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import {
  registerUser,
  loginUser,
  logoutUser,
  getUserRecords,
} from '../services/userService';

const AVATAR_STYLES = {
  amber: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  emerald: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  sky: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  violet: 'bg-violet-500/20 text-violet-300 border-violet-500/40',
  rose: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
};

export default function AuthModal({
  isOpen,
  onClose,
  currentUser,
  onAuthChange,
  onOpenLeaderboard,
  pendingSaveWpm = null,
}) {
  const [mode, setMode] = useState('signup'); // 'login' | 'signup'
  const [identifier, setIdentifier] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tagline, setTagline] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setError('');
      setPassword('');
      setIsSubmitting(false);
    }
  }, [isOpen, mode]);

  if (!isOpen) return null;

  const profileData = currentUser ? getUserRecords(currentUser.id) : null;

  const passwordStrength = (() => {
    if (!password) return { label: '', score: 0, color: 'bg-zinc-800' };
    let score = 0;
    if (password.length >= 6) score += 1;
    if (password.length >= 10) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/[0-9!@#$%^&*()_+\-=[\]{};':",.<>/?]/.test(password)) score += 1;
    if (score <= 1) return { label: 'Weak', score: 1, color: 'bg-red-500' };
    if (score === 2) return { label: 'Fair', score: 2, color: 'bg-amber-500' };
    if (score === 3) return { label: 'Good', score: 3, color: 'bg-sky-400' };
    return { label: 'Strong', score: 4, color: 'bg-emerald-400' };
  })();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError('');
    setIsSubmitting(true);
    try {
      const user = await loginUser({ identifier, password });
      onAuthChange(user);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError('');
    setIsSubmitting(true);
    try {
      const user = await registerUser({ username, email, password, tagline });
      onAuthChange(user);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    logoutUser();
    onAuthChange(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in-up"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#14171d] border border-zinc-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/80">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-zinc-100 font-display">
                {currentUser ? 'Thinker Profile' : 'MindType Account'}
              </h2>
              <p className="text-xs text-zinc-400">
                {currentUser
                  ? 'Your runs are automatically saved to your record history.'
                  : 'Save your runs & climb the True Thought WPM leaderboard.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/70 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {currentUser ? (
          /* Logged-in Profile View */
          <div className="p-6 space-y-5">
            <div className="flex items-center gap-4 rounded-2xl bg-zinc-900/80 border border-zinc-800/80 p-4">
              <div
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center text-lg font-display font-bold uppercase ${
                  AVATAR_STYLES[currentUser.avatarColor] || AVATAR_STYLES.amber
                }`}
              >
                {currentUser.username.slice(0, 2)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-zinc-100 truncate">
                    @{currentUser.username}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    <CheckCircle2 className="w-3 h-3" /> Active
                  </span>
                </div>
                <p className="text-xs text-zinc-400 truncate">{currentUser.email}</p>
                {currentUser.tagline && (
                  <p className="text-[11px] text-amber-300/90 mt-1 truncate">
                    &ldquo;{currentUser.tagline}&rdquo;
                  </p>
                )}
              </div>
            </div>

            {profileData && (
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-zinc-900/70 border border-zinc-800/70 p-3">
                  <span className="text-[11px] text-zinc-500 block">Best Thought WPM</span>
                  <span className="text-2xl font-mono font-bold text-amber-400">
                    {profileData.stats.bestTrueWpm}
                  </span>
                </div>
                <div className="rounded-xl bg-zinc-900/70 border border-zinc-800/70 p-3">
                  <span className="text-[11px] text-zinc-500 block">Saved Runs</span>
                  <span className="text-2xl font-mono font-bold text-zinc-100">
                    {profileData.stats.totalRuns}
                  </span>
                </div>
                <div className="rounded-xl bg-zinc-900/70 border border-zinc-800/70 p-3">
                  <span className="text-[11px] text-zinc-500 block">Avg Coherence</span>
                  <span className="text-xl font-mono font-bold text-emerald-400">
                    {profileData.stats.avgCoherence}%
                  </span>
                </div>
                <div className="rounded-xl bg-zinc-900/70 border border-zinc-800/70 p-3">
                  <span className="text-[11px] text-zinc-500 block">Top Archetype</span>
                  <span className="text-xs font-semibold text-zinc-200 flex items-center gap-1 mt-1 truncate">
                    <Award className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="truncate">{profileData.stats.topArchetype}</span>
                  </span>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-zinc-800/80">
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-red-300 bg-red-500/10 border border-red-500/25 hover:bg-red-500/20 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                Log Out
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLeaderboard('records');
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-amber-500 text-zinc-950 hover:bg-amber-400 transition-colors"
              >
                <Trophy className="w-3.5 h-3.5" />
                View My Records
              </button>
            </div>
          </div>
        ) : (
          /* Guest Login / Signup View */
          <div className="p-6 space-y-5">
            {pendingSaveWpm !== null && (
              <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-2.5 text-xs text-amber-200 flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  Sign up or log in now to save your <strong>{pendingSaveWpm} WPM</strong> run to the leaderboard!
                </span>
              </div>
            )}

            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-1.5 bg-zinc-900/90 p-1 rounded-xl border border-zinc-800">
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                  mode === 'signup'
                    ? 'bg-amber-500 text-zinc-950 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                Sign Up
              </button>
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                  mode === 'login'
                    ? 'bg-amber-500 text-zinc-950 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                Log In
              </button>
            </div>

            {error && (
              <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2.5 text-xs text-red-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {mode === 'signup' ? (
              <form onSubmit={handleSignup} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-300">Username</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. swift_thinker"
                    required
                    className="w-full rounded-xl bg-zinc-900/90 border border-zinc-800 px-3.5 py-2.5 text-sm font-mono text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-amber-500/60"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-300">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="w-full rounded-xl bg-zinc-900/90 border border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-amber-500/60"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-zinc-300">Password</label>
                    {password && (
                      <span className="text-[10px] font-mono text-zinc-400">
                        {passwordStrength.label}
                      </span>
                    )}
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 4 characters"
                    required
                    className="w-full rounded-xl bg-zinc-900/90 border border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-amber-500/60"
                  />
                  {password && (
                    <div className="grid grid-cols-4 gap-1 pt-1">
                      {[1, 2, 3, 4].map((step) => (
                        <div
                          key={step}
                          className={`h-1 rounded-full transition-colors ${
                            passwordStrength.score >= step
                              ? passwordStrength.color
                              : 'bg-zinc-800'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-300">
                    Tagline <span className="text-zinc-500 font-normal">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="e.g. Cereal is definitely soup"
                    maxLength={60}
                    className="w-full rounded-xl bg-zinc-900/90 border border-zinc-800 px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-amber-500/60"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold bg-amber-500 text-zinc-950 hover:bg-amber-400 disabled:opacity-60 transition-colors shadow-lg shadow-amber-500/20"
                >
                  <Sparkles className="w-4 h-4" />
                  {isSubmitting ? 'Deriving Key & Saving...' : 'Create Account & Save Records'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-300">
                    Username or Email
                  </label>
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="swift_thinker or you@example.com"
                    required
                    className="w-full rounded-xl bg-zinc-900/90 border border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-amber-500/60"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-300">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className="w-full rounded-xl bg-zinc-900/90 border border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-amber-500/60"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold bg-amber-500 text-zinc-950 hover:bg-amber-400 disabled:opacity-60 transition-colors shadow-lg shadow-amber-500/20"
                >
                  <LogIn className="w-4 h-4" />
                  {isSubmitting ? 'Verifying Credentials...' : 'Log In'}
                </button>
              </form>
            )}

            <div className="pt-2 border-t border-zinc-800/80 flex items-center gap-2 text-[11px] text-zinc-500">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>
                Protected by PBKDF2-SHA256 (100k iterations + 128-bit salt) &amp; Injection Guard
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
