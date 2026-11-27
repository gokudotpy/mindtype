import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  Sparkles,
  RotateCcw,
  FileText,
  Share2,
  Check,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Cpu,
  BookOpen,
  TrendingUp,
  X,
  Copy,
  Trophy,
  UserPlus,
  Send,
  Cloud,
} from 'lucide-react';

export default function ResultsScreen({
  lang = 'en',
  resultData,
  onTryAnother,
  onRetrySame,
  currentUser = null,
  quickUsername = '',
  savedRecordInfo = null,
  onQuickSaveScore,
  onOpenAuth,
  onOpenLeaderboard,
}) {
  const isTr = lang === 'tr';
  const [showFullText, setShowFullText] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [nicknameInput, setNicknameInput] = useState(
    currentUser?.username || quickUsername || ''
  );
  const [quickSaveError, setQuickSaveError] = useState('');
  const [isSavingQuick, setIsSavingQuick] = useState(false);

  useEffect(() => {
    if (!nicknameInput && (currentUser?.username || quickUsername)) {
      setNicknameInput(currentUser?.username || quickUsername);
    }
  }, [currentUser?.username, quickUsername, nicknameInput]);

  const handleQuickSaveSubmit = async (e) => {
    e.preventDefault();
    if (!onQuickSaveScore || isSavingQuick) return;
    setQuickSaveError('');
    setIsSavingQuick(true);
    try {
      await onQuickSaveScore(nicknameInput);
    } catch (err) {
      setQuickSaveError(err.message || 'Could not save score.');
    } finally {
      setIsSavingQuick(false);
    }
  };

  const {
    promptObj,
    analysis,
    evaluation,
    elapsedSeconds,
    keystrokes,
    wpmHistory = [],
  } = resultData;

  useEffect(() => {
    if (evaluation.trueThoughtWpm >= 20 || evaluation.coherenceScore >= 65) {
      confetti({
        particleCount: 70,
        spread: 65,
        origin: { y: 0.6 },
        colors: ['#fbbf24', '#34d399', '#38bdf8', '#f4f4f5'],
      });
    }
  }, [evaluation.trueThoughtWpm, evaluation.coherenceScore]);

  const sourceLabel =
    evaluation.source === 'gemini'
      ? 'Google Gemini AI'
      : evaluation.source === 'openai'
        ? 'OpenAI Reasoning'
        : isTr
          ? 'Yerel Nöral Simülatör'
          : 'Local Neural Simulator';

  const shareSummaryText = [
    `MindType — True Thought WPM: ${evaluation.trueThoughtWpm}`,
    `Archetype: ${evaluation.thoughtArchetype} (${evaluation.vocabularyRating} Vocab)`,
    `Raw WPM: ${evaluation.rawWpm} | Net WPM: ${evaluation.netWpm} | Coherence: ${evaluation.coherenceScore}% | Relevance: ${evaluation.promptRelevance}%`,
    `Prompt: "${promptObj.text}"`,
    `Words: ${analysis.validWords}/${analysis.totalWords} valid (${analysis.gibberishWords} spam filtered)`,
  ].join('\n');

  const handleCopyShareCard = async () => {
    try {
      await navigator.clipboard.writeText(shareSummaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  // Build simple SVG sparkline path if >= 2 data points exist
  const sparklinePoints = (() => {
    if (!wpmHistory || wpmHistory.length < 2) return null;
    const width = 280;
    const height = 56;
    const maxWpm = Math.max(
      ...wpmHistory.map((d) => Math.max(d.rawWpm, d.netWpm)),
      evaluation.rawWpm,
      20
    );

    const toCoords = (key) =>
      wpmHistory
        .map((pt, i) => {
          const x = (i / (wpmHistory.length - 1)) * width;
          const y = height - (pt[key] / maxWpm) * (height - 8) - 4;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');

    return {
      width,
      height,
      rawPoints: toCoords('rawWpm'),
      netPoints: toCoords('netWpm'),
    };
  })();

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fade-in-up pb-10">
      {/* Fallback notice if live API failed */}
      {evaluation.fallbackNotice && (
        <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-4 py-2.5 text-xs text-amber-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
          <span>{evaluation.fallbackNotice}</span>
        </div>
      )}

      {/* Account / Quick Username Leaderboard Save Bar */}
      {savedRecordInfo ? (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-4 py-3 text-xs text-emerald-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>
              {isTr ? 'Skor ' : 'Score saved as '}
              <strong>@{savedRecordInfo.record?.username || currentUser?.username}</strong>
              {isTr ? ' adına kaydedildi • Sıra: ' : ' • Ranked '}
              <strong className="text-amber-300">
                #{savedRecordInfo.rank} / {savedRecordInfo.totalPlayers}
              </strong>
            </span>
            {savedRecordInfo.isPersonalBest && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500 text-zinc-950">
                {isTr ? 'YENİ REKOR' : 'NEW PB'}
              </span>
            )}
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono bg-zinc-900/80 border border-zinc-700/70 text-zinc-300">
              <Cloud className="w-3 h-3 text-sky-400" />
              {savedRecordInfo.syncedToCloud
                ? isTr
                  ? 'Bulut DB Senkronize'
                  : 'Cloud DB Synced'
                : isTr
                  ? 'Yerel Kayıt'
                  : 'Saved Locally'}
            </span>
          </div>
          {onOpenLeaderboard && (
            <button
              type="button"
              onClick={() => onOpenLeaderboard('global')}
              className="font-mono text-[11px] text-emerald-300 hover:text-emerald-200 underline underline-offset-2"
            >
              {isTr ? 'Canlı Liderlik Tablosunu Gör →' : 'View Live Leaderboard →'}
            </button>
          )}
        </div>
      ) : (
        onQuickSaveScore && (
          <div className="rounded-2xl bg-[#13161c] border border-amber-500/30 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-zinc-200">
                <Trophy className="w-4 h-4 shrink-0 text-amber-400" />
                <span>
                  {isTr ? (
                    <>
                      <strong className="text-amber-300">{evaluation.trueThoughtWpm} WPM</strong>{' '}
                      skorunu ortak liderlik tablosuna kaydet{' '}
                      <span className="text-zinc-400">(giriş gerekmez)</span>
                    </>
                  ) : (
                    <>
                      Save your{' '}
                      <strong className="text-amber-300">{evaluation.trueThoughtWpm} WPM</strong>{' '}
                      score to the shared leaderboard{' '}
                      <span className="text-zinc-400">(no login required)</span>
                    </>
                  )}
                </span>
              </div>
              {onOpenAuth && (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="inline-flex items-center gap-1 text-[11px] font-mono text-zinc-400 hover:text-amber-300 transition-colors"
                >
                  <UserPlus className="w-3 h-3" />
                  {isTr ? 'Veya Kayıt Ol / Giriş Yap' : 'Or Sign Up / Log In'}
                </button>
              )}
            </div>

            <form
              onSubmit={handleQuickSaveSubmit}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
            >
              <input
                type="text"
                value={nicknameInput}
                onChange={(e) => setNicknameInput(e.target.value)}
                placeholder={
                  isTr ? 'Kullanıcı adı gir (örn. berat)' : 'Enter username (e.g. berat)'
                }
                maxLength={20}
                required
                className="flex-1 rounded-xl bg-zinc-900/90 border border-zinc-800 px-3.5 py-2 text-sm font-mono text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-amber-500/60"
              />
              <button
                type="submit"
                disabled={isSavingQuick || !nicknameInput.trim()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-amber-500 text-zinc-950 hover:bg-amber-400 disabled:opacity-60 transition-colors shrink-0 shadow-md shadow-amber-500/15"
              >
                <Send className="w-3.5 h-3.5" />
                {isSavingQuick
                  ? isTr
                    ? 'Kaydediliyor...'
                    : 'Saving Score...'
                  : isTr
                    ? 'Kullanıcı Adı & Skoru Kaydet'
                    : 'Save Username & Score'}
              </button>
            </form>

            {quickSaveError && (
              <p className="text-xs text-red-400 font-mono">{quickSaveError}</p>
            )}
          </div>
        )
      )}

      {/* Hero Score Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#161a23] via-[#12151c] to-[#0f1217] border border-zinc-800/90 p-6 sm:p-8 shadow-2xl">
        <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900/90 border border-zinc-800 text-[11px] font-mono text-zinc-400 mb-3">
              <Cpu className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                {isTr ? `Analiz: ${sourceLabel}` : `Evaluated via ${sourceLabel}`}
              </span>
            </div>

            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
              {isTr ? 'Gerçek Düşünce WPM' : 'True Thought WPM'}
            </p>
            <div className="flex items-baseline gap-3 mt-1">
              <span className="text-6xl sm:text-7xl font-display font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-emerald-400">
                {evaluation.trueThoughtWpm}
              </span>
              <span className="text-lg font-mono text-zinc-400">wpm</span>
            </div>

            {/* Formula Transparency Strip */}
            <div className="mt-4 inline-flex flex-wrap items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900/80 border border-zinc-800/80 text-xs font-mono text-zinc-400">
              <span className="text-zinc-200">
                {evaluation.rawWpm} {isTr ? 'Ham' : 'Raw'}
              </span>
              <span>×</span>
              <span className="text-sky-300">
                {analysis.validWords}/{analysis.totalWords} {isTr ? 'Geçerli' : 'Valid'} (
                {evaluation.validityPercent}%)
              </span>
              <span>=</span>
              <span className="text-zinc-200">{evaluation.netWpm} Net</span>
              <span>×</span>
              <span className="text-emerald-300">
                {evaluation.coherenceScore}% {isTr ? 'Tutarlılık' : 'Coherence'}
              </span>
            </div>
          </div>

          {/* Archetype & Vocabulary Badge */}
          <div className="flex flex-col items-start md:items-end gap-3">
            <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 px-5 py-4 md:text-right w-full md:w-auto">
              <div className="flex items-center md:justify-end gap-2 text-xs font-medium uppercase tracking-wider text-amber-400 mb-1">
                <Award className="w-4 h-4" />
                <span>{isTr ? 'Düşünce Arketipi' : 'Thought Archetype'}</span>
              </div>
              <p className="text-xl font-display font-bold text-zinc-100">
                {evaluation.thoughtArchetype}
              </p>
              <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-zinc-900/90 border border-zinc-700/80 text-[11px] font-mono text-emerald-300">
                <BookOpen className="w-3 h-3" />
                {isTr ? 'Kelime Dağarcığı:' : 'Vocabulary:'} {evaluation.vocabularyRating}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Breakdown Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Coherence & Prompt Relevance */}
        <div className="rounded-2xl bg-[#13161c] border border-zinc-800/80 p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                {isTr ? 'AI Değerlendirmesi' : 'AI Reasoning'}
              </h3>
            </div>

            {/* Coherence Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-300 font-medium">
                  {isTr ? 'Tutarlılık Skoru' : 'Coherence Score'}
                </span>
                <span className="font-mono font-semibold text-emerald-400">
                  {evaluation.coherenceScore}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-300 transition-all duration-700"
                  style={{ width: `${evaluation.coherenceScore}%` }}
                />
              </div>
            </div>

            {/* Relevance Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-300 font-medium">
                  {isTr ? 'Konu Uyumu' : 'Prompt Relevance'}
                </span>
                <span className="font-mono font-semibold text-amber-400">
                  {evaluation.promptRelevance}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-700"
                  style={{ width: `${evaluation.promptRelevance}%` }}
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-zinc-900/90 border border-zinc-800/80 p-3.5 text-xs text-zinc-300 leading-relaxed">
            <span className="text-zinc-500 font-mono uppercase text-[10px] block mb-1">
              {isTr ? 'AI Yorumu' : 'AI Critique'}
            </span>
            &ldquo;{evaluation.critique}&rdquo;
          </div>
        </div>

        {/* Card 2: Anti-Spam & Word Integrity */}
        <div className="rounded-2xl bg-[#13161c] border border-zinc-800/80 p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-emerald-400" />
              {isTr ? 'Anti-Spam Analizi' : 'Anti-Spam Breakdown'}
            </h3>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-zinc-900/80 border border-zinc-800/70 p-3">
                <span className="text-[11px] text-zinc-500 block">
                  {isTr ? 'Yazılan Kelime' : 'Words Typed'}
                </span>
                <span className="text-2xl font-mono font-bold text-zinc-100">
                  {analysis.totalWords}
                </span>
              </div>

              <div className="rounded-xl bg-emerald-500/5 border border-emerald-500/20 p-3">
                <span className="text-[11px] text-emerald-400/80 block">
                  {isTr ? 'Geçerli Kelime' : 'Valid Words'}
                </span>
                <span className="text-2xl font-mono font-bold text-emerald-400">
                  {analysis.validWords}
                </span>
              </div>

              <div className="rounded-xl bg-amber-500/5 border border-amber-500/20 p-3">
                <span className="text-[11px] text-amber-400/80 block">
                  {isTr ? 'Şüpheli / Argo' : 'Suspect / Slang'}
                </span>
                <span className="text-2xl font-mono font-bold text-amber-300">
                  {analysis.suspectWords}
                </span>
              </div>

              <div className="rounded-xl bg-red-500/5 border border-red-500/20 p-3">
                <span className="text-[11px] text-red-400/80 block">
                  {isTr ? 'Elendi (Spam)' : 'Gibberish Filtered'}
                </span>
                <span className="text-2xl font-mono font-bold text-red-400">
                  {analysis.gibberishWords}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs font-mono text-zinc-400 pt-2 border-t border-zinc-800/80">
            <span>
              {keystrokes} {isTr ? 'tuş vuruşu' : 'keystrokes'}
            </span>
            <span>
              {elapsedSeconds.toFixed(1)}s {isTr ? 'süre' : 'duration'}
            </span>
          </div>
        </div>

        {/* Card 3: Velocity Curve & Comparison */}
        <div className="rounded-2xl bg-[#13161c] border border-zinc-800/80 p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-sky-400" />
              {isTr ? 'Hız Dağılımı' : 'Speed Breakdown'}
            </h3>

            <div className="space-y-2.5 text-xs font-mono">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">{isTr ? 'Ham Hız' : 'Raw Speed'}</span>
                <span className="text-zinc-200 font-semibold">{evaluation.rawWpm} WPM</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">
                  {isTr ? 'Net Geçerli Hız' : 'Net Valid Speed'}
                </span>
                <span className="text-sky-300 font-semibold">{evaluation.netWpm} WPM</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">
                  {isTr ? 'Gerçek Düşünce Hızı' : 'True Thought Speed'}
                </span>
                <span className="text-amber-400 font-bold">
                  {evaluation.trueThoughtWpm} WPM
                </span>
              </div>
            </div>

            {/* Session Sparkline */}
            <div className="rounded-xl bg-zinc-900/80 border border-zinc-800/70 p-3">
              <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 mb-1">
                <span>{isTr ? 'Oturum İçi Tempo' : 'Pace Over Session'}</span>
                <span className="flex items-center gap-2">
                  <span className="text-amber-400">● {isTr ? 'Ham' : 'Raw'}</span>
                  <span className="text-emerald-400">● Net</span>
                </span>
              </div>
              {sparklinePoints ? (
                <svg
                  viewBox={`0 0 ${sparklinePoints.width} ${sparklinePoints.height}`}
                  className="w-full h-14 overflow-visible"
                >
                  <polyline
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={sparklinePoints.rawPoints}
                  />
                  <polyline
                    fill="none"
                    stroke="#34d399"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={sparklinePoints.netPoints}
                  />
                </svg>
              ) : (
                <p className="text-[11px] font-mono text-zinc-500 py-3 text-center">
                  {isTr
                    ? `Hızlı sprint ${elapsedSeconds.toFixed(1)}s sürede tamamlandı`
                    : `Quick sprint completed in ${elapsedSeconds.toFixed(1)}s`}
                </p>
              )}
            </div>
          </div>

          <div className="text-[11px] text-zinc-500 truncate" title={promptObj.text}>
            {isTr ? 'Konu:' : 'Prompt:'} <span className="text-zinc-300">{promptObj.text}</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={onTryAnother}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-amber-500 text-zinc-950 hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/20"
        >
          <Sparkles className="w-4 h-4" />
          {isTr ? 'Başka Konu Dene' : 'Try Another Prompt'}
        </button>

        <button
          type="button"
          onClick={onRetrySame}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-[#161a22] text-zinc-200 border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/80 transition-all"
        >
          <RotateCcw className="w-4 h-4" />
          {isTr ? 'Tekrar Dene' : 'Retry Prompt'}
        </button>

        <button
          type="button"
          onClick={() => setShowFullText((v) => !v)}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${
            showFullText
              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
              : 'bg-[#161a22] text-zinc-200 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/80'
          }`}
        >
          <FileText className="w-4 h-4" />
          {showFullText
            ? isTr
              ? 'Metni Gizle'
              : 'Hide Full Text'
            : isTr
              ? 'Tam Metni İncele'
              : 'Review Full Text'}
        </button>

        <button
          type="button"
          onClick={() => {
            setShowShareModal(true);
            handleCopyShareCard();
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-[#161a22] text-zinc-200 border border-zinc-800 hover:border-amber-500/40 hover:text-amber-300 transition-all"
        >
          <Share2 className="w-4 h-4" />
          {isTr ? 'Skor Kartını Paylaş' : 'Share Score Card'}
        </button>

        {onOpenLeaderboard && (
          <button
            type="button"
            onClick={() => onOpenLeaderboard('global')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-[#161a22] text-zinc-200 border border-zinc-800 hover:border-amber-500/40 hover:text-amber-300 transition-all"
          >
            <Trophy className="w-4 h-4 text-amber-400" />
            {isTr ? 'Liderlik Tablosu' : 'Leaderboard'}
          </button>
        )}
      </div>

      {/* Annotated Full-Text Review Drawer */}
      {showFullText && (
        <div className="rounded-2xl bg-[#11141a] border border-zinc-800 p-6 space-y-4 animate-fade-in-up">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 pb-3">
            <h4 className="text-sm font-semibold text-zinc-200">
              {isTr ? 'Açıklamalı Düşünce Metni' : 'Annotated Thought Transcript'}
            </h4>
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
              <span className="inline-flex items-center gap-1 text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" /> {isTr ? 'Geçerli' : 'Valid'}
              </span>
              <span className="inline-flex items-center gap-1 text-amber-300">
                <AlertTriangle className="w-3.5 h-3.5" /> {isTr ? 'Şüpheli / Yazım' : 'Suspect / Slang'}
              </span>
              <span className="inline-flex items-center gap-1 text-red-400">
                <ShieldAlert className="w-3.5 h-3.5" /> {isTr ? 'Elendi (Spam)' : 'Gibberish Filtered'}
              </span>
            </div>
          </div>

          <div className="font-mono text-base leading-relaxed whitespace-pre-wrap break-words text-zinc-200">
            {analysis.tokens.map((tok, i) => {
              if (tok.type !== 'word') {
                return <span key={i}>{tok.text}</span>;
              }
              if (tok.status === 'suspect') {
                return (
                  <span
                    key={i}
                    title={tok.reason}
                    className="text-amber-200 bg-amber-500/10 px-1 rounded underline decoration-amber-400 decoration-wavy underline-offset-4 cursor-help"
                  >
                    {tok.text}
                  </span>
                );
              }
              if (tok.status === 'gibberish') {
                return (
                  <span
                    key={i}
                    title={`${tok.rule}: ${tok.reason}`}
                    className="text-red-300 bg-red-500/15 px-1 rounded underline decoration-red-500 decoration-wavy underline-offset-4 cursor-help"
                  >
                    {tok.text}
                  </span>
                );
              }
              return <span key={i}>{tok.text}</span>;
            })}
          </div>

          {analysis.activeAlerts.length > 0 && (
            <div className="pt-3 border-t border-zinc-800/80 space-y-1.5">
              <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                {isTr ? 'İşaretlenen Kelimeler ve Sebepleri' : 'Flagged Token Reasons'}
              </p>
              <div className="flex flex-wrap gap-2">
                {analysis.activeAlerts.map((al, idx) => {
                  const wordList = (al.examples || [al.example]).map((w) => `"${w}"`).join(', ');
                  return (
                    <span
                      key={idx}
                      className={`text-xs font-mono px-2.5 py-1 rounded-lg border ${
                        al.status === 'gibberish'
                          ? 'bg-red-500/10 border-red-500/25 text-red-300'
                          : 'bg-amber-500/10 border-amber-500/25 text-amber-300'
                      }`}
                    >
                      {wordList} — {al.reason} ({al.count}x)
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Share Score Card Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in-up">
          <div className="w-full max-w-md rounded-2xl bg-[#14171d] border border-zinc-800 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-800">
              <span className="text-sm font-semibold text-zinc-200 font-display">
                MindType Score Card
              </span>
              <button
                type="button"
                onClick={() => setShowShareModal(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="rounded-2xl bg-gradient-to-br from-[#191e28] to-[#0f1217] border border-amber-500/25 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold tracking-wider text-amber-400 uppercase">
                    MindType
                  </span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300">
                    {evaluation.thoughtArchetype}
                  </span>
                </div>

                <div>
                  <span className="text-[11px] uppercase tracking-wider text-zinc-400 block">
                    True Thought WPM
                  </span>
                  <span className="text-5xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-emerald-400">
                    {evaluation.trueThoughtWpm}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-800/80 text-center font-mono">
                  <div>
                    <span className="text-[10px] text-zinc-500 block">RAW WPM</span>
                    <span className="text-sm font-bold text-zinc-200">{evaluation.rawWpm}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-500 block">COHERENCE</span>
                    <span className="text-sm font-bold text-emerald-400">
                      {evaluation.coherenceScore}%
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-500 block">RELEVANCE</span>
                    <span className="text-sm font-bold text-amber-300">
                      {evaluation.promptRelevance}%
                    </span>
                  </div>
                </div>

                <p className="text-xs text-zinc-400 italic border-t border-zinc-800/80 pt-3">
                  &ldquo;{promptObj.text}&rdquo;
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopyShareCard}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-amber-500 text-zinc-950 hover:bg-amber-400 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied Score Card to Clipboard!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy Share Text
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
