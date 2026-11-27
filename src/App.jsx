import React, { useState, useCallback, useEffect } from 'react';
import {
  Brain,
  Key,
  Sparkles,
  Trophy,
  Cpu,
  Zap,
  User,
  LogIn,
} from 'lucide-react';
import TypingArena from './components/TypingArena';
import ResultsScreen from './components/ResultsScreen';
import ApiKeyModal from './components/ApiKeyModal';
import AuthModal from './components/AuthModal';
import LeaderboardModal from './components/LeaderboardModal';
import { getRandomPrompt } from './data/prompts';
import { evaluateThoughts, getAIConfig } from './services/aiService';
import {
  getCurrentUser,
  getUserRecords,
  saveRunRecord,
  getQuickUsername,
  saveQuickScore,
  syncCloudLeaderboard,
} from './services/userService';

export default function App() {
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem('mindtype_lang');
      return saved === 'en' || saved === 'tr' ? saved : 'tr';
    } catch {
      return 'tr';
    }
  });
  const [category, setCategory] = useState('quick-debates');
  const [promptObj, setPromptObj] = useState(() =>
    getRandomPrompt('quick-debates', null, (() => {
      try {
        const saved = localStorage.getItem('mindtype_lang');
        return saved === 'en' || saved === 'tr' ? saved : 'tr';
      } catch {
        return 'tr';
      }
    })())
  );
  const [timerOption, setTimerOption] = useState(30); // 30 | 60 | 0 (Free)
  const [view, setView] = useState('typing'); // 'typing' | 'analyzing' | 'results'
  const [resultData, setResultData] = useState(null);
  const [savedRecordInfo, setSavedRecordInfo] = useState(null);

  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());
  const [quickUsername, setQuickUsername] = useState(() => getQuickUsername());
  const [bestWpm, setBestWpm] = useState(() => {
    try {
      const user = getCurrentUser();
      const quick = getQuickUsername();
      const playerId = user?.id || (quick ? `quick_${quick.toLowerCase()}` : null);
      const userBest = playerId ? getUserRecords(playerId).stats.bestTrueWpm : 0;
      const localBest = Number(localStorage.getItem('mindtype_best_wpm') || 0);
      return Math.max(userBest, localBest);
    } catch {
      return 0;
    }
  });

  const [aiConfig, setAiConfig] = useState(() => getAIConfig());
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [leaderboardModal, setLeaderboardModal] = useState({
    isOpen: false,
    tab: 'global',
  });
  const [leaderboardRefreshKey, setLeaderboardRefreshKey] = useState(0);

  // Sync latest shared leaderboard scores on initial load
  useEffect(() => {
    syncCloudLeaderboard().then((res) => {
      if (res.online && res.added > 0) {
        setLeaderboardRefreshKey((k) => k + 1);
      }
    });
  }, []);

  const openLeaderboard = useCallback((tab = 'global') => {
    setLeaderboardModal({ isOpen: true, tab });
  }, []);

  const handleLanguageChange = useCallback(
    (nextLang) => {
      if (nextLang === lang) return;
      setLang(nextLang);
      try {
        localStorage.setItem('mindtype_lang', nextLang);
      } catch {
        // Ignore storage errors
      }
      setPromptObj(getRandomPrompt(category, null, nextLang));
      setResultData(null);
      setSavedRecordInfo(null);
      setView('typing');
    },
    [lang, category]
  );

  const handleCategoryChange = useCallback(
    (nextCategory) => {
      setCategory(nextCategory);
      setPromptObj(getRandomPrompt(nextCategory, null, lang));
      if (nextCategory === 'thought-dump') {
        setTimerOption((prev) => (prev === 30 ? 60 : prev));
      }
      setSavedRecordInfo(null);
      setView('typing');
    },
    [lang]
  );

  const handleNewPrompt = useCallback(() => {
    setPromptObj((prev) => getRandomPrompt(category, prev?.id, lang));
  }, [category, lang]);

  const handleCompleteTest = useCallback(
    async (submission) => {
      setView('analyzing');
      const evaluation = await evaluateThoughts({ ...submission, lang });

      const fullResult = {
        ...submission,
        evaluation,
      };
      setResultData(fullResult);

      if (currentUser) {
        const saved = await saveRunRecord({ user: currentUser, resultData: fullResult });
        setSavedRecordInfo(saved);
        setLeaderboardRefreshKey((k) => k + 1);
      } else {
        setSavedRecordInfo(null);
      }

      setBestWpm((prevBest) => {
        const updated = Math.max(prevBest, evaluation.trueThoughtWpm);
        try {
          localStorage.setItem('mindtype_best_wpm', String(updated));
        } catch {
          // Ignore storage errors
        }
        return updated;
      });

      setView('results');
    },
    [currentUser, lang]
  );

  const handleQuickSaveScore = useCallback(
    async (username) => {
      if (!resultData) return;
      const saved = await saveQuickScore({ username, resultData });
      setQuickUsername(saved.record.username);
      setSavedRecordInfo(saved);
      setLeaderboardRefreshKey((k) => k + 1);
      setBestWpm((prev) => Math.max(prev, saved.record.trueThoughtWpm));
    },
    [resultData]
  );

  const handleAuthChange = useCallback(
    async (user) => {
      setCurrentUser(user);
      if (user) {
        // If user just signed in/up while viewing an unsaved guest result, save it immediately
        if (view === 'results' && resultData && !savedRecordInfo) {
          const saved = await saveRunRecord({ user, resultData });
          setSavedRecordInfo(saved);
          setLeaderboardRefreshKey((k) => k + 1);
        }
        const profileBest = getUserRecords(user.id).stats.bestTrueWpm;
        setBestWpm((prev) => Math.max(prev, profileBest));
      } else {
        setSavedRecordInfo(null);
        try {
          setBestWpm(Number(localStorage.getItem('mindtype_best_wpm') || 0));
        } catch {
          setBestWpm(0);
        }
      }
    },
    [view, resultData, savedRecordInfo]
  );

  const handleTryAnother = useCallback(() => {
    setPromptObj((prev) => getRandomPrompt(category, prev?.id, lang));
    setResultData(null);
    setSavedRecordInfo(null);
    setView('typing');
  }, [category, lang]);

  const handleRetrySame = useCallback(() => {
    setResultData(null);
    setSavedRecordInfo(null);
    setView('typing');
  }, []);

  const aiBadgeText =
    aiConfig.provider === 'gemini' && aiConfig.apiKey
      ? 'Gemini Live'
      : aiConfig.provider === 'openai' && aiConfig.apiKey
        ? 'OpenAI Live'
        : 'Local Neural';

  const anyModalOpen =
    isKeyModalOpen || isAuthModalOpen || leaderboardModal.isOpen;

  return (
    <div className="min-h-screen flex flex-col bg-[#0d0f12] text-zinc-100">
      {/* Minimalist Top Bar */}
      <header className="w-full border-b border-zinc-800/60 bg-[#0d0f12]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => setView('typing')}
            className="flex items-center gap-2.5 group text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-zinc-950 shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display font-bold text-lg tracking-tight text-zinc-100">
                  Mind<span className="text-amber-400">Type</span>
                </span>
                <span className="hidden sm:inline-block text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700/70">
                  0ms
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 hidden md:block">
                Real-Time Thought-Speed Typing
              </p>
            </div>
          </button>

          {/* Right Utilities */}
          <div className="flex items-center gap-2">
            {/* Language Switcher EN | TR */}
            <div
              className="flex items-center gap-0.5 bg-zinc-900/90 p-0.5 rounded-xl border border-zinc-800"
              role="group"
              aria-label="Language switch"
            >
              <button
                type="button"
                onClick={() => handleLanguageChange('tr')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all ${
                  lang === 'tr'
                    ? 'bg-amber-500 text-zinc-950 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                TR
              </button>
              <button
                type="button"
                onClick={() => handleLanguageChange('en')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all ${
                  lang === 'en'
                    ? 'bg-amber-500 text-zinc-950 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                EN
              </button>
            </div>

            {bestWpm > 0 && (
              <div
                className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900/90 border border-zinc-800 text-xs font-mono"
                title="Personal Best True Thought WPM"
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-zinc-400">Best:</span>
                <span className="text-amber-300 font-semibold">{bestWpm} WPM</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => openLeaderboard('global')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#14171d] border border-zinc-800 hover:border-amber-500/40 text-zinc-200 hover:text-amber-300 transition-all"
              title="Open Leaderboard & Saved Records"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Leaderboard</span>
            </button>

            <button
              type="button"
              onClick={() => setIsKeyModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#14171d] border border-zinc-800 hover:border-amber-500/40 text-zinc-300 hover:text-amber-300 transition-all"
              title="Configure AI Evaluation Engine"
            >
              {aiConfig.provider !== 'local' && aiConfig.apiKey ? (
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Cpu className="w-3.5 h-3.5 text-emerald-400" />
              )}
              <span className="font-mono hidden md:inline">{aiBadgeText}</span>
              <Key className="w-3 h-3 text-zinc-500" />
            </button>

            <button
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                currentUser
                  ? 'bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/20'
                  : quickUsername
                    ? 'bg-amber-500/15 border border-amber-500/35 text-amber-300 hover:bg-amber-500/20'
                    : 'bg-amber-500 text-zinc-950 hover:bg-amber-400 shadow-md shadow-amber-500/15'
              }`}
              title={
                currentUser
                  ? 'View account profile'
                  : quickUsername
                    ? 'Quick nickname active — click to Sign In or create an account'
                    : 'Sign In or Create Account'
              }
            >
              {currentUser ? (
                <>
                  <User className="w-3.5 h-3.5" />
                  <span className="font-mono max-w-[96px] truncate">
                    @{currentUser.username}
                  </span>
                </>
              ) : quickUsername ? (
                <>
                  <User className="w-3.5 h-3.5" />
                  <span className="font-mono max-w-[96px] truncate">
                    @{quickUsername}
                  </span>
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Stage */}
      <main className="flex-1 flex flex-col justify-center px-4 sm:px-6 py-8 sm:py-10">
        {view === 'typing' && (
          <TypingArena
            lang={lang}
            category={category}
            onCategoryChange={handleCategoryChange}
            promptObj={promptObj}
            onNewPrompt={handleNewPrompt}
            timerOption={timerOption}
            onTimerOptionChange={setTimerOption}
            onComplete={handleCompleteTest}
            disableShortcuts={anyModalOpen}
          />
        )}

        {view === 'analyzing' && (
          <div className="max-w-md mx-auto text-center space-y-5 py-16 animate-fade-in-up">
            <div className="relative w-16 h-16 mx-auto">
              <div className="absolute inset-0 rounded-2xl bg-amber-500/20 animate-ping" />
              <div className="relative w-16 h-16 rounded-2xl bg-[#14171d] border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-xl">
                <Zap className="w-7 h-7 animate-pulse" />
              </div>
            </div>
            <div className="space-y-1.5">
              <h3 className="text-lg font-display font-semibold text-zinc-100">
                {lang === 'tr'
                  ? 'Düşünce Tutarlılığı Analiz Ediliyor...'
                  : 'Evaluating Thought Coherence...'}
              </h3>
              <p className="text-xs font-mono text-zinc-400">
                {lang === 'tr'
                  ? 'Tek çağrılık anlamsal analiz & Gerçek Düşünce WPM hesaplanıyor'
                  : 'Running single-call semantic analysis & computing True Thought WPM'}
              </p>
            </div>
          </div>
        )}

        {view === 'results' && resultData && (
          <ResultsScreen
            lang={lang}
            resultData={resultData}
            onTryAnother={handleTryAnother}
            onRetrySame={handleRetrySame}
            currentUser={currentUser}
            quickUsername={quickUsername}
            savedRecordInfo={savedRecordInfo}
            onQuickSaveScore={handleQuickSaveScore}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onOpenLeaderboard={openLeaderboard}
          />
        )}
      </main>

      {/* Subtle Footer */}
      <footer className="border-t border-zinc-800/50 py-4 px-4 sm:px-6 text-center text-[11px] font-mono text-zinc-600">
        MindType • Client-side 0ms anti-spam engine • Post-test single-call AI scoring
      </footer>

      <ApiKeyModal
        isOpen={isKeyModalOpen}
        onClose={() => setIsKeyModalOpen(false)}
        onSave={(updated) => setAiConfig(updated)}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        currentUser={currentUser}
        onAuthChange={handleAuthChange}
        onOpenLeaderboard={openLeaderboard}
        pendingSaveWpm={
          view === 'results' && resultData && !savedRecordInfo
            ? resultData.evaluation.trueThoughtWpm
            : null
        }
      />

      <LeaderboardModal
        isOpen={leaderboardModal.isOpen}
        initialTab={leaderboardModal.tab}
        onClose={() => setLeaderboardModal((prev) => ({ ...prev, isOpen: false }))}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        refreshKey={leaderboardRefreshKey}
      />
    </div>
  );
}
