import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Shuffle,
  RotateCcw,
  Send,
  Timer,
  Gauge,
  FileText,
  ShieldCheck,
  AlertTriangle,
  Ban,
  Flame,
  Sparkles,
  BookOpen,
  Feather,
  Infinity as InfinityIcon,
} from 'lucide-react';
import { getPromptCategories } from '../data/prompts';
import { analyzeText, calculateScores } from '../utils/antiSpam';

const TIMER_OPTIONS_EN = [
  { id: 30, label: '30s' },
  { id: 60, label: '60s' },
  { id: 0, label: 'Free' },
];

const TIMER_OPTIONS_TR = [
  { id: 30, label: '30sn' },
  { id: 60, label: '60sn' },
  { id: 0, label: 'Serbest' },
];

const CATEGORY_ICONS = {
  'quick-debates': Flame,
  'story-sparks': BookOpen,
  'thought-dump': Feather,
};

export default function TypingArena({
  lang = 'en',
  category,
  onCategoryChange,
  promptObj,
  onNewPrompt,
  timerOption,
  onTimerOptionChange,
  onComplete,
  disableShortcuts = false,
}) {
  const isTr = lang === 'tr';
  const categories = useMemo(() => getPromptCategories(lang), [lang]);
  const timerOptions = isTr ? TIMER_OPTIONS_TR : TIMER_OPTIONS_EN;
  const [text, setText] = useState('');
  const [keystrokes, setKeystrokes] = useState(0);
  const [cursorIndex, setCursorIndex] = useState(0);
  const [status, setStatus] = useState('idle'); // 'idle' | 'running' | 'locked'
  const [timeLeft, setTimeLeft] = useState(timerOption);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [tabArmed, setTabArmed] = useState(false);
  const [isFocused, setIsFocused] = useState(true);
  const [wpmHistory, setWpmHistory] = useState([]);

  const textareaRef = useRef(null);
  const canvasScrollRef = useRef(null);
  const caretRef = useRef(null);
  const startTimestampRef = useRef(null);
  const tabTimeoutRef = useRef(null);
  const submittedRef = useRef(false);

  // Refs holding latest state so timer callback always submits exact final snapshot
  const latestRef = useRef({
    text: '',
    keystrokes: 0,
    elapsedSeconds: 0,
    wpmHistory: [],
    promptObj,
    timerOption,
    lang,
  });

  useEffect(() => {
    latestRef.current = {
      text,
      keystrokes,
      elapsedSeconds,
      wpmHistory,
      promptObj,
      timerOption,
      lang,
    };
  }, [text, keystrokes, elapsedSeconds, wpmHistory, promptObj, timerOption, lang]);

  // Reset test state whenever prompt or timer option changes
  const resetTest = useCallback(
    (shufflePrompt = false) => {
      submittedRef.current = false;
      startTimestampRef.current = null;
      setText('');
      setKeystrokes(0);
      setCursorIndex(0);
      setStatus('idle');
      setTimeLeft(timerOption);
      setElapsedSeconds(0);
      setWpmHistory([]);
      setTabArmed(false);
      if (shufflePrompt) {
        onNewPrompt();
      }
      requestAnimationFrame(() => {
        textareaRef.current?.focus();
      });
    },
    [timerOption, onNewPrompt]
  );

  useEffect(() => {
    resetTest(false);
  }, [promptObj.id, timerOption, resetTest]);

  // Focus textarea on mount
  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  const triggerSubmit = useCallback(
    (overrideElapsed = null) => {
      if (submittedRef.current) return;
      const snap = latestRef.current;
      if (!snap.text.trim()) return;

      submittedRef.current = true;
      setStatus('locked');

      const exactElapsed =
        overrideElapsed ??
        (startTimestampRef.current
          ? Math.max(1, (Date.now() - startTimestampRef.current) / 1000)
          : Math.max(1, snap.elapsedSeconds));

      const finalAnalysis = analyzeText(snap.text, { isFinal: true, lang: snap.lang });

      onComplete({
        text: snap.text,
        keystrokes: snap.keystrokes,
        elapsedSeconds: exactElapsed,
        timerOption: snap.timerOption,
        promptObj: snap.promptObj,
        analysis: finalAnalysis,
        wpmHistory: snap.wpmHistory,
        lang: snap.lang,
      });
    },
    [onComplete]
  );

  // High-precision timer loop
  useEffect(() => {
    if (status !== 'running') return;

    const interval = setInterval(() => {
      if (!startTimestampRef.current) return;
      const elapsed = (Date.now() - startTimestampRef.current) / 1000;
      const roundedElapsed = Math.floor(elapsed);
      setElapsedSeconds(elapsed);

      // Capture speed sparkline snapshot every 2 seconds
      if (roundedElapsed > 0 && roundedElapsed % 2 === 0) {
        const snap = latestRef.current;
        const liveAnalysis = analyzeText(snap.text, { isFinal: false, lang: snap.lang });
        const scores = calculateScores({
          keystrokes: snap.keystrokes,
          elapsedSeconds: elapsed,
          validWords: liveAnalysis.validWords,
          totalWords: liveAnalysis.totalWords,
        });
        setWpmHistory((prev) => {
          if (prev.length > 0 && prev[prev.length - 1].second === roundedElapsed) {
            return prev;
          }
          return [
            ...prev,
            {
              second: roundedElapsed,
              rawWpm: scores.rawWpm,
              netWpm: scores.netWpm,
            },
          ];
        });
      }

      if (timerOption > 0) {
        const remaining = Math.max(0, timerOption - elapsed);
        setTimeLeft(remaining);
        if (remaining <= 0) {
          clearInterval(interval);
          if (latestRef.current.text.trim()) {
            triggerSubmit(timerOption);
          } else {
            // If timer ran out with zero input, reset cleanly
            resetTest(false);
          }
        }
      }
    }, 100);

    return () => clearInterval(interval);
  }, [status, timerOption, triggerSubmit, resetTest]);

  // Global Tab + Enter shortcut listener (Tab again or Esc cancels restart arming)
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if (status === 'locked' || disableShortcuts) return;

      if (e.key === 'Tab') {
        e.preventDefault();
        if (tabTimeoutRef.current) clearTimeout(tabTimeoutRef.current);

        if (tabArmed) {
          setTabArmed(false);
          return;
        }

        setTabArmed(true);
        tabTimeoutRef.current = setTimeout(() => {
          setTabArmed(false);
        }, 4000);
        return;
      }

      if (e.key === 'Escape') {
        if (tabArmed) {
          e.preventDefault();
          if (tabTimeoutRef.current) clearTimeout(tabTimeoutRef.current);
          setTabArmed(false);
          textareaRef.current?.focus();
        }
        return;
      }

      if (e.key === 'Enter' && tabArmed) {
        e.preventDefault();
        if (tabTimeoutRef.current) clearTimeout(tabTimeoutRef.current);
        setTabArmed(false);
        resetTest(false);
        return;
      }

      // Disarm if user resumes typing any non-modifier key
      if (
        tabArmed &&
        !['Shift', 'Control', 'Alt', 'Meta', 'CapsLock'].includes(e.key)
      ) {
        if (tabTimeoutRef.current) clearTimeout(tabTimeoutRef.current);
        setTabArmed(false);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
      if (tabTimeoutRef.current) clearTimeout(tabTimeoutRef.current);
    };
  }, [tabArmed, status, disableShortcuts, resetTest]);

  // Keep caret scrolled into view
  useEffect(() => {
    if (caretRef.current && canvasScrollRef.current) {
      caretRef.current.scrollIntoView({ block: 'nearest' });
    }
  }, [text, cursorIndex]);

  const analysis = useMemo(() => {
    return analyzeText(text, { isFinal: status === 'locked', lang });
  }, [text, status, lang]);

  const liveScores = useMemo(() => {
    return calculateScores({
      keystrokes,
      elapsedSeconds: status === 'idle' ? 0 : Math.max(elapsedSeconds, 0.5),
      validWords: analysis.validWords,
      totalWords: analysis.totalWords,
    });
  }, [keystrokes, elapsedSeconds, status, analysis.validWords, analysis.totalWords]);

  const handleTextChange = (e) => {
    if (status === 'locked') return;
    const nextVal = e.target.value;
    const prevLen = text.length;

    // Count net forward character inputs as keystrokes (preventing paste abuse inflation)
    const diff = nextVal.length - prevLen;
    if (diff > 0) {
      // Cap single-event paste burst keystrokes while preserving normal rapid typing
      const keystrokeDelta = diff <= 3 ? diff : Math.min(diff, 5);
      setKeystrokes((k) => k + keystrokeDelta);
    }

    if (status === 'idle' && nextVal.length > 0) {
      startTimestampRef.current = Date.now();
      setStatus('running');
    }

    setText(nextVal);
    setCursorIndex(e.target.selectionStart ?? nextVal.length);
  };

  const handleSelect = (e) => {
    setCursorIndex(e.target.selectionStart ?? text.length);
  };

  const handleTextareaKeyDown = (e) => {
    if (status === 'locked') return;
    // In Free mode (timerOption === 0), Enter without Shift submits when text exists
    if (e.key === 'Enter' && !e.shiftKey && !tabArmed && timerOption === 0) {
      e.preventDefault();
      if (text.trim()) {
        triggerSubmit();
      }
    }
  };

  // Render tokens with exact caret placement at cursorIndex
  const renderedContent = useMemo(() => {
    if (!text) return null;

    let offset = 0;
    let caretPlaced = false;
    const nodes = [];

    const CaretNode = (
      <span
        key="live-caret"
        ref={caretRef}
        className={`inline-block w-[2.5px] h-[1.35em] align-middle rounded-full -mx-[1px] transition-opacity ${
          isFocused
            ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.75)] animate-caret-blink'
            : 'bg-zinc-600 opacity-50'
        }`}
      />
    );

    analysis.tokens.forEach((tok, idx) => {
      const start = offset;
      const end = start + tok.text.length;
      offset = end;

      const hasCaretInside = !caretPlaced && cursorIndex >= start && cursorIndex <= end;

      let wordClass = 'text-zinc-100';
      let titleAttr = undefined;

      if (tok.type === 'word') {
        if (tok.status === 'suspect') {
          wordClass =
            'text-amber-200 underline decoration-amber-400/80 decoration-wavy underline-offset-[5px]';
          titleAttr = `${tok.reason}`;
        } else if (tok.status === 'gibberish') {
          wordClass =
            'text-red-300 bg-red-500/15 rounded px-0.5 underline decoration-red-500 decoration-wavy underline-offset-[5px]';
          titleAttr = `Filtered (${tok.rule}): ${tok.reason}`;
        }
      }

      if (hasCaretInside) {
        caretPlaced = true;
        const localPos = cursorIndex - start;
        const before = tok.text.slice(0, localPos);
        const after = tok.text.slice(localPos);

        nodes.push(
          <span key={`tok-${idx}`} className={wordClass} title={titleAttr}>
            {before}
            {CaretNode}
            {after}
          </span>
        );
      } else {
        nodes.push(
          <span key={`tok-${idx}`} className={wordClass} title={titleAttr}>
            {tok.text}
          </span>
        );
      }
    });

    if (!caretPlaced) {
      nodes.push(CaretNode);
    }

    return nodes;
  }, [text, analysis.tokens, cursorIndex, isFocused]);

  // Timer visual display & urgency styling
  const displayTime =
    timerOption > 0
      ? `${Math.ceil(timeLeft)}${isTr ? 'sn' : 's'}`
      : `${Math.floor(elapsedSeconds)}${isTr ? 'sn' : 's'}`;

  const timerColorClass =
    timerOption > 0 && status === 'running' && timeLeft <= 5
      ? 'text-red-400 animate-pulse'
      : timerOption > 0 && status === 'running' && timeLeft <= 10
        ? 'text-amber-400'
        : 'text-emerald-400';

  const activeCategoryObj =
    categories.find((c) => c.id === category) || categories[0];

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fade-in-up">
      {/* Monkeytype-style Mode & Timer Control Pill Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-[#13161c] border border-zinc-800/80 shadow-lg">
        {/* Category Switcher */}
        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id] || Sparkles;
            const active = cat.id === category;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryChange(cat.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                  active
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        <div className="hidden sm:block h-5 w-px bg-zinc-800" />

        {/* Timer & Prompt Controls */}
        <div className="flex items-center gap-2 ml-auto sm:ml-0">
          <div className="flex items-center gap-1 bg-zinc-900/90 p-1 rounded-xl border border-zinc-800/80">
            {timerOptions.map((opt) => {
              const active = timerOption === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onTimerOptionChange(opt.id)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono font-medium transition-all ${
                    active
                      ? 'bg-zinc-800 text-amber-300 shadow-sm'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {opt.id === 0 && <InfinityIcon className="w-3 h-3" />}
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => resetTest(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-zinc-300 bg-zinc-900/80 border border-zinc-800 hover:border-amber-500/40 hover:text-amber-300 transition-all"
            title={isTr ? 'Başka konuya geç' : 'Shuffle to another prompt'}
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isTr ? 'Yeni Konu' : 'New Prompt'}</span>
          </button>

          <button
            type="button"
            onClick={() => resetTest(false)}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/70 transition-colors"
            title={isTr ? 'Mevcut konuyu sıfırla (Tab + Enter)' : 'Restart current prompt (Tab + Enter)'}
            aria-label="Restart test"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Prompt Card */}
      <div className="relative rounded-2xl bg-gradient-to-br from-[#161a22] to-[#11141a] border border-zinc-800/90 px-6 py-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Sparkles className="w-3 h-3" />
            {activeCategoryObj.label}
          </span>
          <span className="text-[11px] font-mono text-zinc-500">
            {timerOption === 0
              ? isTr
                ? 'Serbest mod: Analiz için Enter (satır için Shift+Enter)'
                : 'Freeflow: Press Enter to analyze (Shift+Enter for new line)'
              : isTr
                ? 'Sayaç ilk tuş vuruşunla başlar'
                : 'Timer begins on your first keystroke'}
          </span>
        </div>

        <h2 className="text-xl sm:text-2xl font-display font-semibold text-zinc-100 leading-snug">
          {promptObj.text}
        </h2>
      </div>

      {/* Real-Time HUD Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-[#13161c] border border-zinc-800/80 px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-zinc-500 font-medium">
              {timerOption > 0 ? (isTr ? 'Kalan Süre' : 'Time Left') : isTr ? 'Geçen Süre' : 'Elapsed'}
            </p>
            <p className={`text-2xl font-mono font-bold mt-0.5 ${timerColorClass}`}>
              {displayTime}
            </p>
          </div>
          <Timer className="w-5 h-5 text-zinc-600" />
        </div>

        <div className="rounded-xl bg-[#13161c] border border-zinc-800/80 px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-zinc-500 font-medium">
              {isTr ? 'Ham WPM' : 'Raw WPM'}
            </p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <p className="text-2xl font-mono font-bold text-amber-400">
                {status === 'idle' ? 0 : liveScores.rawWpm}
              </p>
              {status !== 'idle' && (
                <span className="text-[11px] font-mono text-zinc-500">
                  net {liveScores.netWpm}
                </span>
              )}
            </div>
          </div>
          <Gauge className="w-5 h-5 text-zinc-600" />
        </div>

        <div className="rounded-xl bg-[#13161c] border border-zinc-800/80 px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-zinc-500 font-medium">
              {isTr ? 'Kelime' : 'Words'}
            </p>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <p className="text-2xl font-mono font-bold text-zinc-100">
                {analysis.validWords}
              </p>
              <span className="text-xs font-mono text-zinc-500">
                / {analysis.totalWords}
              </span>
            </div>
          </div>
          <FileText className="w-5 h-5 text-zinc-600" />
        </div>

        <div className="rounded-xl bg-[#13161c] border border-zinc-800/80 px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-zinc-500 font-medium">
              {isTr ? 'Doğruluk' : 'Accuracy'}
            </p>
            <p
              className={`text-2xl font-mono font-bold mt-0.5 ${
                analysis.accuracy >= 90
                  ? 'text-emerald-400'
                  : analysis.accuracy >= 70
                    ? 'text-amber-400'
                    : 'text-red-400'
              }`}
            >
              {analysis.accuracy}%
            </p>
          </div>
          <ShieldCheck className="w-5 h-5 text-zinc-600" />
        </div>
      </div>

      {/* Interactive Distraction-Free Typing Canvas */}
      <div
        onClick={() => textareaRef.current?.focus()}
        className={`relative rounded-2xl bg-[#101318] border transition-all duration-200 cursor-text shadow-2xl ${
          isFocused
            ? 'border-amber-500/40 ring-1 ring-amber-500/15'
            : 'border-zinc-800/80 opacity-90'
        }`}
      >
        {/* Hidden real textarea capturing native keyboard input, IME, backspace, selection */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleTextChange}
          onSelect={handleSelect}
          onKeyUp={handleSelect}
          onKeyDown={handleTextareaKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={status === 'locked'}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          aria-label="Thought typing input"
          className="absolute inset-0 w-full h-full opacity-0 resize-none cursor-text z-10"
        />

        {/* Visual rendered token layer */}
        <div
          ref={canvasScrollRef}
          className="relative z-20 pointer-events-none min-h-[240px] max-h-[360px] overflow-y-auto p-6 sm:p-8 font-mono text-lg sm:text-xl leading-relaxed whitespace-pre-wrap break-words"
        >
          {!text ? (
            <div className="flex items-start text-zinc-500 select-none">
              <span
                className={`inline-block w-[2.5px] h-[1.35em] rounded-full mr-2 mt-0.5 ${
                  isFocused
                    ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.75)] animate-caret-blink'
                    : 'bg-zinc-600'
                }`}
              />
              <span>
                {isTr
                  ? 'Gerçek düşüncelerini yazmaya başla... '
                  : 'Start typing your genuine thoughts... '}
                <span className="text-zinc-600">
                  {isTr
                    ? '0ms anti-spam her kelimeyi anlık denetler.'
                    : 'Real-time 0ms anti-spam inspects every word as you flow.'}
                </span>
              </span>
            </div>
          ) : (
            <div className="pointer-events-auto">{renderedContent}</div>
          )}
        </div>

        {/* Bottom Canvas Status Bar */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-6 py-3 border-t border-zinc-800/70 bg-[#13161c]/80 rounded-b-2xl">
          {/* Anti-spam live indicators */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {analysis.gibberishWords === 0 && analysis.suspectWords === 0 ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-400/90 font-medium">
                <ShieldCheck className="w-3.5 h-3.5" />
                {isTr ? '0ms Anti-Spam: Temiz Akış' : '0ms Anti-Spam: Clean Flow'}
              </span>
            ) : (
              <>
                {analysis.gibberishWords > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-500/10 border border-red-500/25 text-red-300 font-mono">
                    <Ban className="w-3 h-3" />
                    {analysis.gibberishWords} {isTr ? 'anlamsız' : 'gibberish'}
                  </span>
                )}
                {analysis.suspectWords > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/25 text-amber-300 font-mono">
                    <AlertTriangle className="w-3 h-3" />
                    {analysis.suspectWords} {isTr ? 'şüpheli' : 'suspect'}
                  </span>
                )}
                {analysis.activeAlerts[0] && (
                  <span className="text-zinc-400 truncate max-w-[260px] sm:max-w-xs">
                    • {analysis.activeAlerts[0].reason}
                  </span>
                )}
              </>
            )}
          </div>

          {/* Shortcut hints + Submit action */}
          <div className="flex items-center gap-3 ml-auto">
            {tabArmed ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (tabTimeoutRef.current) clearTimeout(tabTimeoutRef.current);
                  setTabArmed(false);
                  textareaRef.current?.focus();
                }}
                className="text-xs font-mono text-amber-300 bg-amber-500/15 border border-amber-500/35 hover:bg-amber-500/25 px-2.5 py-1 rounded-lg animate-pulse transition-colors"
                title={isTr ? 'İptal için tıkla veya Tab / Esc bas' : 'Click or press Tab / Esc to cancel'}
              >
                {isTr
                  ? 'Yenilemek için Enter • İptal için Tab veya Esc'
                  : 'Press Enter to restart • Tab or Esc to cancel'}
              </button>
            ) : (
              <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-mono text-zinc-500">
                <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
                  Tab
                </kbd>
                <span>+</span>
                <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
                  Enter
                </kbd>
                <span className="ml-0.5">{isTr ? 'yenile' : 'restart'}</span>
              </span>
            )}

            <button
              type="button"
              disabled={!text.trim() || status === 'locked'}
              onClick={(e) => {
                e.stopPropagation();
                triggerSubmit();
              }}
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                text.trim() && status !== 'locked'
                  ? 'bg-amber-500 text-zinc-950 hover:bg-amber-400 shadow-lg shadow-amber-500/20 cursor-pointer'
                  : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              {isTr ? 'Gönder & Analiz Et' : 'Submit & Analyze'}
            </button>
          </div>
        </div>
      </div>

      {/* Unfocused click-to-resume prompt */}
      {!isFocused && status === 'running' && (
        <div className="text-center">
          <button
            type="button"
            onClick={() => textareaRef.current?.focus()}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium bg-zinc-800/90 text-amber-300 border border-amber-500/30 hover:bg-zinc-800 transition-colors"
          >
            Click anywhere in the typing canvas to resume focus
          </button>
        </div>
      )}
    </div>
  );
}
