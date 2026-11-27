import React, { useState, useMemo } from 'react';
import {
  X,
  Trophy,
  Medal,
  History,
  Trash2,
  UserPlus,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Infinity as InfinityIcon,
  RefreshCw,
  Cloud,
} from 'lucide-react';
import {
  getLeaderboard,
  getUserRecords,
  deleteUserRecord,
  syncCloudLeaderboard,
  getQuickUsername,
} from '../services/userService';

const CATEGORY_FILTERS = [
  { id: 'all', label: 'All Categories' },
  { id: 'quick-debates', label: 'Quick Debates' },
  { id: 'story-sparks', label: 'Story Sparks' },
  { id: 'thought-dump', label: 'Thought Dump' },
];

const TIMER_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 30, label: '30s' },
  { id: 60, label: '60s' },
  { id: 0, label: 'Free' },
];

const AVATAR_STYLES = {
  amber: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  emerald: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  sky: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  violet: 'bg-violet-500/20 text-violet-300 border-violet-500/40',
  rose: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
};

const CATEGORY_LABELS = {
  'quick-debates': 'Debate',
  'story-sparks': 'Story',
  'thought-dump': 'Freeflow',
};

function formatTimeAgo(ts) {
  const diffSec = Math.max(1, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

export default function LeaderboardModal({
  isOpen,
  initialTab = 'global',
  onClose,
  currentUser,
  onOpenAuth,
  refreshKey = 0,
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [timerFilter, setTimerFilter] = useState('all');
  const [bestPerUser, setBestPerUser] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [localRefresh, setLocalRefresh] = useState(0);
  const [cloudStatus, setCloudStatus] = useState({ online: false, storageEngine: 'local', syncing: false });

  const activeQuickName = getQuickUsername();
  const activePlayerId =
    currentUser?.id || (activeQuickName ? `quick_${activeQuickName.toLowerCase()}` : null);
  const activeDisplayName = currentUser?.username || activeQuickName || '';

  const handleSyncCloud = React.useCallback(async () => {
    setCloudStatus((prev) => ({ ...prev, syncing: true }));
    const res = await syncCloudLeaderboard();
    setCloudStatus({
      online: res.online,
      storageEngine: res.storageEngine,
      syncing: false,
    });
    setLocalRefresh((v) => v + 1);
  }, []);

  React.useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setExpandedId(null);
      handleSyncCloud();
    }
  }, [isOpen, initialTab, handleSyncCloud]);

  const leaderboardEntries = useMemo(() => {
    void refreshKey;
    void localRefresh;
    return getLeaderboard({
      category: categoryFilter,
      timerOption: timerFilter,
      bestPerUser,
    });
  }, [categoryFilter, timerFilter, bestPerUser, refreshKey, localRefresh]);

  const userProfile = useMemo(() => {
    void refreshKey;
    void localRefresh;
    return getUserRecords(activePlayerId);
  }, [activePlayerId, refreshKey, localRefresh]);

  if (!isOpen) return null;

  const userRankIdx = activePlayerId
    ? leaderboardEntries.findIndex((e) => e.userId === activePlayerId)
    : -1;

  const handleDeleteRecord = (recordId) => {
    if (!activePlayerId) return;
    deleteUserRecord(recordId, activePlayerId);
    setLocalRefresh((v) => v + 1);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in-up"
    >
      <div className="w-full max-w-4xl max-h-[88vh] flex flex-col rounded-2xl bg-[#14171d] border border-zinc-800 shadow-2xl overflow-hidden">
        {/* Top Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-zinc-800/80">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/15 text-amber-400">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-zinc-100 font-display">
                  MindType Leaderboard &amp; Records
                </h2>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono border ${
                    cloudStatus.online
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      : 'bg-zinc-900 border-zinc-700 text-zinc-400'
                  }`}
                >
                  <Cloud className="w-3 h-3" />
                  {cloudStatus.online ? 'Shared Cloud Live' : 'Local Cache'}
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Ranked by True Thought WPM (Net Speed × AI Coherence)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSyncCloud}
              disabled={cloudStatus.syncing}
              className="p-2 rounded-xl text-zinc-400 hover:text-amber-300 bg-zinc-900/80 border border-zinc-800 hover:border-amber-500/40 transition-colors"
              title="Refresh live scores from database"
              aria-label="Refresh leaderboard"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${cloudStatus.syncing ? 'animate-spin text-amber-400' : ''}`}
              />
            </button>

            {/* Tab Switch */}
            <div className="flex items-center gap-1 bg-zinc-900/90 p-1 rounded-xl border border-zinc-800">
              <button
                type="button"
                onClick={() => setActiveTab('global')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'global'
                    ? 'bg-amber-500 text-zinc-950'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Trophy className="w-3.5 h-3.5" />
                Leaderboard
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('records')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'records'
                    ? 'bg-amber-500 text-zinc-950'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                My Records
                {activePlayerId && userProfile.stats.totalRuns > 0 && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                      activeTab === 'records'
                        ? 'bg-zinc-950/20 text-zinc-950'
                        : 'bg-zinc-800 text-zinc-300'
                    }`}
                  >
                    {userProfile.stats.totalRuns}
                  </span>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/70 transition-colors"
              aria-label="Close leaderboard"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {activeTab === 'global' ? (
          <>
            {/* Filters Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3 bg-[#101318] border-b border-zinc-800/70">
              <div className="flex flex-wrap items-center gap-1.5">
                {CATEGORY_FILTERS.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryFilter(cat.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                      categoryFilter === cat.id
                        ? 'bg-amber-500/15 text-amber-300 border border-amber-500/35'
                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 border border-transparent'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-1 bg-zinc-900/80 p-1 rounded-lg border border-zinc-800">
                  {TIMER_FILTERS.map((tf) => (
                    <button
                      key={String(tf.id)}
                      type="button"
                      onClick={() => setTimerFilter(tf.id)}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono transition-colors ${
                        timerFilter === tf.id
                          ? 'bg-zinc-800 text-amber-300'
                          : 'text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      {tf.id === 0 && <InfinityIcon className="w-3 h-3" />}
                      {tf.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setBestPerUser((v) => !v)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border transition-colors ${
                    bestPerUser
                      ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                      : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                  }`}
                >
                  {bestPerUser ? 'Best / Player' : 'All Runs'}
                </button>
              </div>
            </div>

            {/* Leaderboard List */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-2">
              {leaderboardEntries.length === 0 ? (
                <div className="text-center py-12 text-sm text-zinc-500">
                  No records match this filter yet. Complete a run to claim #1!
                </div>
              ) : (
                leaderboardEntries.map((entry, idx) => {
                  const rank = idx + 1;
                  const isMe =
                    (activePlayerId && entry.userId === activePlayerId) ||
                    (activeDisplayName &&
                      entry.username.toLowerCase() === activeDisplayName.toLowerCase());
                  const isExpanded = expandedId === entry.id;

                  return (
                    <div
                      key={entry.id}
                      className={`rounded-xl border transition-all ${
                        isMe
                          ? 'bg-amber-500/10 border-amber-500/35'
                          : 'bg-[#101318] border-zinc-800/80 hover:border-zinc-700/90'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId((prev) => (prev === entry.id ? null : entry.id))
                        }
                        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {/* Rank Badge */}
                          <div className="w-8 flex items-center justify-center shrink-0">
                            {rank === 1 ? (
                              <Medal className="w-5 h-5 text-amber-400" />
                            ) : rank === 2 ? (
                              <Medal className="w-5 h-5 text-zinc-300" />
                            ) : rank === 3 ? (
                              <Medal className="w-5 h-5 text-amber-700" />
                            ) : (
                              <span className="text-xs font-mono text-zinc-500">
                                #{rank}
                              </span>
                            )}
                          </div>

                          {/* Avatar + Username */}
                          <div
                            className={`w-9 h-9 rounded-xl border flex items-center justify-center text-xs font-mono font-bold uppercase shrink-0 ${
                              AVATAR_STYLES[entry.avatarColor] || AVATAR_STYLES.amber
                            }`}
                          >
                            {entry.username.slice(0, 2)}
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-zinc-100 truncate">
                                @{entry.username}
                              </span>
                              {isMe && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500 text-zinc-950">
                                  YOU
                                </span>
                              )}
                              <span className="hidden sm:inline-block text-[11px] font-mono text-zinc-500">
                                • {entry.thoughtArchetype}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-zinc-500 mt-0.5">
                              <span>{CATEGORY_LABELS[entry.category] || entry.category}</span>
                              <span>•</span>
                              <span>
                                {entry.timerOption === 0 ? 'Free' : `${entry.timerOption}s`}
                              </span>
                              <span>•</span>
                              <span>{formatTimeAgo(entry.createdAt)}</span>
                            </div>
                          </div>
                        </div>

                        {/* Metrics */}
                        <div className="flex items-center gap-4 sm:gap-6 shrink-0">
                          <div className="hidden md:block text-right font-mono">
                            <span className="text-[10px] text-zinc-500 block">
                              RAW / NET
                            </span>
                            <span className="text-xs text-zinc-300">
                              {entry.rawWpm} / {entry.netWpm}
                            </span>
                          </div>

                          <div className="hidden sm:block text-right font-mono">
                            <span className="text-[10px] text-zinc-500 block">
                              COHERENCE
                            </span>
                            <span className="text-xs text-emerald-400 font-semibold">
                              {entry.coherenceScore}%
                            </span>
                          </div>

                          <div className="text-right font-mono min-w-[70px]">
                            <span className="text-[10px] text-zinc-500 block">
                              THOUGHT WPM
                            </span>
                            <span className="text-xl font-bold text-amber-400">
                              {entry.trueThoughtWpm}
                            </span>
                          </div>

                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-zinc-500" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-zinc-500" />
                          )}
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="px-4 pb-3.5 pt-2 border-t border-zinc-800/70 text-xs space-y-1.5 bg-zinc-950/40 rounded-b-xl">
                          <p className="text-zinc-400">
                            <span className="text-zinc-500 font-mono uppercase text-[10px] mr-1.5">
                              Prompt:
                            </span>
                            {entry.promptText}
                          </p>
                          {entry.textSnippet && (
                            <p className="text-zinc-300 font-mono bg-zinc-900/70 border border-zinc-800/70 rounded-lg p-2.5 leading-relaxed">
                              &ldquo;{entry.textSnippet}&rdquo;
                            </p>
                          )}
                          <div className="flex flex-wrap gap-3 text-[11px] font-mono text-zinc-500 pt-1">
                            <span>
                              Valid Words: {entry.validWords}/{entry.totalWords}
                            </span>
                            <span>Relevance: {entry.promptRelevance}%</span>
                            <span>Vocab: {entry.vocabularyRating}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Rank Banner */}
            <div className="px-6 py-3 bg-[#101318] border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-3">
              {activePlayerId ? (
                <div className="text-xs font-mono text-zinc-300 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  {userRankIdx >= 0 ? (
                    <span>
                      @{activeDisplayName} Rank:{' '}
                      <strong className="text-amber-300">
                        #{userRankIdx + 1} of {leaderboardEntries.length}
                      </strong>{' '}
                      • Score:{' '}
                      <strong className="text-emerald-400">
                        {leaderboardEntries[userRankIdx].trueThoughtWpm} WPM
                      </strong>
                    </span>
                  ) : (
                    <span>
                      @{activeDisplayName} has no saved record in this filter yet — complete a test!
                    </span>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-between w-full gap-3">
                  <span className="text-xs text-zinc-400">
                    Finish a test and enter a username (no login needed!) or sign in to claim your rank.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAuth();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-500 text-zinc-950 hover:bg-amber-400 transition-colors shrink-0"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Sign Up / Log In
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          /* My Saved Records Tab */
          <div className="flex-1 overflow-y-auto p-6">
            {!activePlayerId ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400">
                  <UserPlus className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-semibold text-zinc-100">
                    Save a Score with Your Username or Account
                  </h3>
                  <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                    Complete a typing prompt and save with any username (no sign-up needed), or create an account to build your history.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAuth();
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-amber-500 text-zinc-950 hover:bg-amber-400 transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  Sign Up / Log In
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Summary Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl bg-[#101318] border border-zinc-800/80 p-3.5">
                    <span className="text-[11px] text-zinc-500 block">Best Thought WPM</span>
                    <span className="text-2xl font-mono font-bold text-amber-400">
                      {userProfile.stats.bestTrueWpm}
                    </span>
                  </div>
                  <div className="rounded-xl bg-[#101318] border border-zinc-800/80 p-3.5">
                    <span className="text-[11px] text-zinc-500 block">Average WPM</span>
                    <span className="text-2xl font-mono font-bold text-zinc-100">
                      {userProfile.stats.avgTrueWpm}
                    </span>
                  </div>
                  <div className="rounded-xl bg-[#101318] border border-zinc-800/80 p-3.5">
                    <span className="text-[11px] text-zinc-500 block">Avg Coherence</span>
                    <span className="text-2xl font-mono font-bold text-emerald-400">
                      {userProfile.stats.avgCoherence}%
                    </span>
                  </div>
                  <div className="rounded-xl bg-[#101318] border border-zinc-800/80 p-3.5">
                    <span className="text-[11px] text-zinc-500 block">Total Valid Words</span>
                    <span className="text-2xl font-mono font-bold text-sky-400">
                      {userProfile.stats.totalValidWords}
                    </span>
                  </div>
                </div>

                {/* History List */}
                {userProfile.records.length === 0 ? (
                  <div className="text-center py-10 rounded-2xl border border-dashed border-zinc-800 text-sm text-zinc-500">
                    No saved runs yet for @{activeDisplayName}. Complete a typing prompt to log your first record!
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {userProfile.records.map((rec) => (
                      <div
                        key={rec.id}
                        className="rounded-xl bg-[#101318] border border-zinc-800/80 p-4 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="text-xl font-mono font-bold text-amber-400">
                              {rec.trueThoughtWpm} WPM
                            </span>
                            <span className="text-xs font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                              {CATEGORY_LABELS[rec.category] || rec.category} •{' '}
                              {rec.timerOption === 0 ? 'Free' : `${rec.timerOption}s`}
                            </span>
                            <span className="text-xs font-mono text-emerald-400">
                              {rec.coherenceScore}% Coherence
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-mono text-zinc-500">
                              {formatTimeAgo(rec.createdAt)}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDeleteRecord(rec.id)}
                              className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                              title="Delete saved record"
                              aria-label="Delete saved record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <p className="text-xs text-zinc-300 font-medium">{rec.promptText}</p>
                        {rec.textSnippet && (
                          <p className="text-xs font-mono text-zinc-400 bg-zinc-900/70 rounded-lg p-2.5">
                            &ldquo;{rec.textSnippet}&rdquo;
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
