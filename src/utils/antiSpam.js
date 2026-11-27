import {
  CONSONANT_CLUSTER_EXCEPTIONS,
  VOWELLESS_VALID_WORDS,
  isDictionaryWord,
} from './dictionary.js';

const KEYBOARD_MASH_PATTERNS = [
  'asdf',
  'sdfg',
  'dfgh',
  'fghj',
  'ghjk',
  'hjkl',
  'qwer',
  'wert',
  'erty',
  'rtyu',
  'tyui',
  'yuio',
  'uiop',
  'zxcv',
  'xcvb',
  'cvbn',
  'vbnm',
  'lkjh',
  'kjhg',
  'jhgf',
  'hgfd',
  'gfds',
  'fdsa',
  'poiu',
  'oiuy',
  'iuyt',
  'mnbv',
  'nbvc',
  'bvcx',
  'vcxz',
];

/**
 * Strips leading/trailing punctuation and normalizes a token to lowercase.
 */
export function normalizeWord(rawToken, lang = 'en') {
  if (!rawToken) return '';
  const stripped = rawToken.replace(
    /^[.,!?;:"'()[\]{}<>—–\-/\\*~`@#$%^&+=|_]+|[.,!?;:"'()[\]{}<>—–\-/\\*~`@#$%^&+=|_]+$/g,
    ''
  );
  return lang === 'tr' ? stripped.toLocaleLowerCase('tr-TR') : stripped.toLowerCase();
}

/**
 * Inspects a single normalized word in its surrounding sequence context.
 * Returns { word, clean, status: 'valid' | 'suspect' | 'gibberish', reason, rule }.
 */
export function validateWord(rawWord, index, allCleanWords, lang = 'en') {
  const clean = normalizeWord(rawWord, lang);
  const isTr = lang === 'tr';

  if (!clean) {
    return {
      word: rawWord,
      clean: '',
      status: 'valid',
      rule: 'punctuation',
      reason: isTr ? 'Noktalama işareti' : 'Punctuation token',
    };
  }

  // 1. Repetition Limiter: disallow same word 3+ times consecutively (e.g. "cool cool cool")
  if (
    index >= 2 &&
    clean === allCleanWords[index - 1] &&
    clean === allCleanWords[index - 2]
  ) {
    return {
      word: rawWord,
      clean,
      status: 'gibberish',
      rule: 'repeat-3x',
      reason: isTr
        ? 'Aynı kelime art arda 3+ kez tekrarlandı'
        : 'Same word repeated 3+ times consecutively',
    };
  }

  // 2. 2-word loop limiter: disallow looping 2 words 3+ times (e.g. "dog cat dog cat dog cat")
  if (
    index >= 5 &&
    clean !== allCleanWords[index - 1] &&
    clean === allCleanWords[index - 2] &&
    clean === allCleanWords[index - 4] &&
    allCleanWords[index - 1] === allCleanWords[index - 3] &&
    allCleanWords[index - 3] === allCleanWords[index - 5]
  ) {
    return {
      word: rawWord,
      clean,
      status: 'gibberish',
      rule: 'pair-loop',
      reason: isTr
        ? '2 kelimelik tekrar döngüsü algılandı'
        : '2-word loop detected (repeated cycle)',
    };
  }

  // Pure numeric tokens (years, counts, percentages) are valid
  if (/^\d+([.,]\d+)?(%|s|st|nd|rd|th)?$/.test(clean)) {
    return {
      word: rawWord,
      clean,
      status: 'valid',
      rule: 'number',
      reason: isTr ? 'Sayısal değer' : 'Numeric value',
    };
  }

  const alphaOnly = clean.replace(/['’-]/g, '');
  const maxLen = isTr ? 28 : 22;

  // 3. Max length > 22 chars (28 chars for Turkish agglutinative words)
  if (clean.length > maxLen) {
    return {
      word: rawWord,
      clean,
      status: 'gibberish',
      rule: 'max-length',
      reason: isTr
        ? `Kelime ${maxLen} karakteri aşıyor`
        : `Word exceeds ${maxLen} characters`,
    };
  }

  // 4. More than 2 consecutive identical letters (e.g. "haaaave", "çooooook")
  if (/([a-zçğıöşü])\1{2,}/i.test(alphaOnly)) {
    return {
      word: rawWord,
      clean,
      status: 'gibberish',
      rule: 'triple-char',
      reason: isTr
        ? 'Art arda 2’den fazla aynı harf'
        : 'More than 2 consecutive identical letters',
    };
  }

  // 5. >4 consecutive consonants
  const consonantRegex = isTr
    ? /[bcçdfgğhjklmnprsştvyz]{5,}/i
    : /[bcdfghjklmnpqrstvwxz]{5,}/i;
  const hasFiveConsonants = consonantRegex.test(alphaOnly);
  if (
    hasFiveConsonants &&
    !CONSONANT_CLUSTER_EXCEPTIONS.has(alphaOnly) &&
    !isDictionaryWord(clean, lang)
  ) {
    return {
      word: rawWord,
      clean,
      status: 'gibberish',
      rule: 'consonant-mash',
      reason: isTr
        ? 'Art arda 4’ten fazla ünsüz harf'
        : 'More than 4 consecutive consonants',
    };
  }

  // 6. Keyboard row mash or >=4-letter word with zero vowels
  const vowelRegex = isTr ? /[aeıioöuü]/i : /[aeiouy]/i;
  if (
    (alphaOnly.length >= 4 &&
      !vowelRegex.test(alphaOnly) &&
      !(!isTr && VOWELLESS_VALID_WORDS.has(alphaOnly))) ||
    (KEYBOARD_MASH_PATTERNS.some((pat) => alphaOnly.includes(pat)) &&
      !isDictionaryWord(clean, lang))
  ) {
    return {
      word: rawWord,
      clean,
      status: 'gibberish',
      rule: 'keyboard-mash',
      reason: isTr
        ? 'Rastgele klavye vuruşu veya sesli harfsiz kelime'
        : 'Keyboard mash or unpronounceable cluster',
    };
  }

  // 7. Dictionary & suffix check
  if (isDictionaryWord(clean, lang)) {
    return {
      word: rawWord,
      clean,
      status: 'valid',
      rule: 'dictionary',
      reason: isTr ? 'Geçerli Türkçe kelime' : 'Valid English word',
    };
  }

  // Single character fragments
  const allowedSingle = isTr ? ['o', 'a', 'e'] : ['a', 'i', 'o'];
  if (alphaOnly.length === 1 && !allowedSingle.includes(alphaOnly)) {
    return {
      word: rawWord,
      clean,
      status: 'suspect',
      rule: 'single-char',
      reason: isTr ? 'Tek harf parçası' : 'Single-letter fragment',
    };
  }

  // Passes anti-mash rules but not found in core dictionary -> suspect (slang, proper noun, or typo)
  return {
    word: rawWord,
    clean,
    status: 'suspect',
    rule: 'unrecognized',
    reason: isTr
      ? 'Sözlük dışı, argo veya yazım hatası'
      : 'Unrecognized word, slang, or spelling slip',
  };
}

/**
 * Analyzes an entire text string in real-time (<1ms).
 */
export function analyzeText(text, { isFinal = false, lang = 'en' } = {}) {
  if (!text || !text.trim()) {
    return {
      tokens: [],
      totalWords: 0,
      validWords: 0,
      suspectWords: 0,
      gibberishWords: 0,
      accuracy: 100,
      activeAlerts: [],
    };
  }

  // Split into alternating whitespace and word tokens so exact layout/spacing is preserved
  const rawParts = text.split(/(\s+)/);
  const endsWithSpace = /\s$/.test(text);

  // First extract word entries with clean forms for contextual repetition checks
  const wordEntries = [];
  for (let i = 0; i < rawParts.length; i++) {
    const part = rawParts[i];
    if (!part || /^\s+$/.test(part)) continue;
    const clean = normalizeWord(part, lang);
    if (!clean) continue;
    wordEntries.push({
      partIndex: i,
      raw: part,
      clean,
    });
  }

  const allCleanWords = wordEntries.map((e) => e.clean);
  const alertMap = new Map();
  const validatedByPartIndex = new Map();

  let totalWords = 0;
  let validWords = 0;
  let suspectWords = 0;
  let gibberishWords = 0;

  wordEntries.forEach((entry, wordIdx) => {
    const isLastWord = wordIdx === wordEntries.length - 1;
    const isTypingInProgress = !isFinal && !endsWithSpace && isLastWord;

    let result = validateWord(entry.raw, wordIdx, allCleanWords, lang);

    // While actively mid-word, avoid flagging short incomplete prefixes as suspect typos
    if (isTypingInProgress && result.status === 'suspect') {
      result = {
        ...result,
        status: 'valid',
        rule: 'in-progress',
        reason: 'Typing in progress',
        isInProgress: true,
      };
    }

    validatedByPartIndex.set(entry.partIndex, result);

    if (!result.isInProgress) {
      totalWords += 1;
      if (result.status === 'valid') validWords += 1;
      else if (result.status === 'suspect') suspectWords += 1;
      else if (result.status === 'gibberish') gibberishWords += 1;
    }

    if (result.status === 'gibberish' || (result.status === 'suspect' && !result.isInProgress)) {
      const key = `${result.rule}:${result.reason}`;
      if (!alertMap.has(key)) {
        alertMap.set(key, {
          rule: result.rule,
          status: result.status,
          reason: result.reason,
          example: result.word,
          examples: [result.word],
          count: 1,
        });
      } else {
        const existing = alertMap.get(key);
        existing.count += 1;
        if (existing.examples.length < 6 && !existing.examples.includes(result.word)) {
          existing.examples.push(result.word);
        }
      }
    }
  });

  const tokens = rawParts.map((part, idx) => {
    if (!part) return null;
    if (/^\s+$/.test(part)) {
      return { type: 'space', text: part };
    }
    const validation = validatedByPartIndex.get(idx);
    if (!validation) {
      return { type: 'punct', text: part, status: 'valid' };
    }
    return {
      type: 'word',
      text: part,
      ...validation,
    };
  }).filter(Boolean);

  const accuracy =
    totalWords > 0
      ? Math.round(((validWords + suspectWords * 0.5) / totalWords) * 100)
      : 100;

  return {
    tokens,
    totalWords,
    validWords,
    suspectWords,
    gibberishWords,
    accuracy: Math.max(0, Math.min(100, accuracy)),
    activeAlerts: Array.from(alertMap.values()),
  };
}

/**
 * Implements the MindType scoring formula:
 * - Raw WPM = (Keystrokes / 5) / Minutes
 * - Net WPM = Raw WPM * (Valid Words / Total Words)
 * - True Thought WPM = Net WPM * (Coherence Score / 100)
 */
export function calculateScores({
  keystrokes,
  elapsedSeconds,
  validWords,
  totalWords,
  coherenceScore = 100,
}) {
  const safeSeconds = Math.max(elapsedSeconds, 1);
  const minutes = safeSeconds / 60;
  const rawWpm = keystrokes > 0 ? keystrokes / 5 / minutes : 0;
  const validityRatio = totalWords > 0 ? validWords / totalWords : 0;
  const netWpm = rawWpm * validityRatio;
  const clampedCoherence = Math.max(0, Math.min(100, coherenceScore));
  const trueThoughtWpm = netWpm * (clampedCoherence / 100);

  return {
    rawWpm: Math.round(rawWpm),
    netWpm: Math.round(netWpm),
    trueThoughtWpm: Math.round(trueThoughtWpm),
    rawWpmExact: Number(rawWpm.toFixed(1)),
    netWpmExact: Number(netWpm.toFixed(1)),
    trueThoughtWpmExact: Number(trueThoughtWpm.toFixed(1)),
    validityPercent: totalWords > 0 ? Math.round(validityRatio * 100) : 0,
  };
}
