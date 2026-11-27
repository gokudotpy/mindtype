import { calculateScores, normalizeWord } from '../utils/antiSpam.js';
import { toAsciiTurkish } from '../utils/dictionary.js';

const STORAGE_KEY = 'mindtype_ai_config';

const DEFAULT_CONFIG = {
  provider: 'local', // 'local' | 'gemini' | 'openai'
  apiKey: '',
  model: '',
};

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'is', 'are', 'was', 'were', 'be', 'been',
  'being', 'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by', 'from', 'up', 'about',
  'into', 'over', 'after', 'it', 'its', 'you', 'your', 'that', 'this', 'these',
  'those', 'what', 'which', 'who', 'whom', 'how', 'why', 'when', 'where', 'would',
  'could', 'should', 'can', 'will', 'do', 'does', 'did', 'have', 'has', 'had',
  'if', 'then', 'than', 'or', 'your', 'make', 'case', 'defend', 'position', 'words',
  'argument', 'take', 'stance', 'pure', 'freeflow', 'prompt', 'rules', 'type',
  'whatever', 'moving', 'through', 'mind', 'right', 'now',
]);

const LOGICAL_CONNECTORS = new Set([
  'because', 'therefore', 'however', 'although', 'though', 'while', 'since', 'but',
  'so', 'then', 'suddenly', 'when', 'if', 'actually', 'instead', 'meanwhile',
  'furthermore', 'moreover', 'besides', 'unlike', 'whereas', 'unless', 'until',
  'eventually', 'finally', 'first', 'second', 'obviously', 'clearly', 'honestly',
  'technically', 'essentially', 'ultimately', 'nevertheless', 'despite', 'still',
]);

const DEBATE_MARKERS = new Set([
  'argue', 'argument', 'agree', 'disagree', 'reason', 'because', 'evidence', 'proof',
  'prove', 'claim', 'opinion', 'position', 'definitely', 'obviously', 'technically',
  'compare', 'versus', 'superior', 'better', 'worse', 'best', 'worst', 'logic',
  'logical', 'fact', 'definition', 'category', 'debate', 'always', 'never', 'should',
  'would', 'must', 'clearly', 'point', 'counter', 'example',
]);

const STORY_MARKERS = new Set([
  'suddenly', 'whispered', 'looked', 'walked', 'opened', 'eyes', 'voice', 'door',
  'hand', 'hands', 'heart', 'room', 'street', 'night', 'morning', 'dark', 'light',
  'saw', 'heard', 'felt', 'thought', 'ran', 'stepped', 'stared', 'frozen', 'silence',
  'shadow', 'moment', 'minute', 'breath', 'around', 'behind', 'slowly', 'quietly',
]);

export function getAIConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CONFIG };
    const parsed = JSON.parse(raw);
    return {
      provider: ['local', 'gemini', 'openai'].includes(parsed.provider) ? parsed.provider : 'local',
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
      model: typeof parsed.model === 'string' ? parsed.model : '',
    };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

export function saveAIConfig(config) {
  const clean = {
    provider: ['local', 'gemini', 'openai'].includes(config?.provider) ? config.provider : 'local',
    apiKey: (config?.apiKey || '').trim(),
    model: (config?.model || '').trim(),
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage quota errors
  }
  return clean;
}

const STOP_WORDS_TR = new Set([
  've', 'veya', 'ile', 'ama', 'fakat', 'ancak', 'lakin', 'oysa', 'çünkü', 'cunku',
  'bu', 'şu', 'su', 'o', 'bir', 'iki', 'için', 'icin', 'gibi', 'kadar', 'daha', 'en',
  'çok', 'cok', 'mi', 'mı', 'mu', 'mü', 'mı', 'ne', 'neden', 'nasıl', 'nasil',
  'kim', 'hangi', 'de', 'da', 'ki', 'olur', 'olmalı', 'olmali', 'sence', 'bence',
  'kelimede', 'fikrini', 'savun', 'tezini', 'yaz', 'anlat', 'nedir', 'yoksa',
]);

const LOGICAL_CONNECTORS_TR = new Set([
  'çünkü', 'cunku', 'ancak', 'fakat', 'ama', 'lakin', 'oysa', 'dolayısıyla', 'dolayisiyla',
  'sonuçta', 'sonucta', 'örneğin', 'ornegin', 'mesela', 'üstelik', 'ustelik', 'ayrıca',
  'ayrica', 'böylece', 'boylece', 'rağmen', 'ragmen', 'aslında', 'aslinda', 'hatta',
  'özellikle', 'ozellikle', 'kısacası', 'kisacasi', 'eğer', 'eger', 'madem', 'yani',
  'yine', 'haliyle', 'nitekim', 'öncelikle', 'oncelikle', 'sonra',
]);

const DEBATE_MARKERS_TR = new Set([
  'bence', 'kesinlikle', 'savunuyorum', 'kanıt', 'kanit', 'mantıklı', 'mantikli',
  'aksine', 'tartışma', 'tartisma', 'daha', 'olmalı', 'olmali', 'gerekiyor', 'gerekir',
  'şart', 'sart', 'doğru', 'dogru', 'yanlış', 'yanlis', 'katılıyorum', 'katiliyorum',
  'katılmıyorum', 'katilmiyorum', 'avantaj', 'dezavantaj', 'sebebi', 'nedeni', 'çözüm',
  'cozum', 'net', 'kesin', 'elbette', 'tabii', 'açıkça', 'acikca',
]);

const STORY_MARKERS_TR = new Set([
  'aniden', 'birden', 'baktım', 'baktim', 'gördüm', 'gordum', 'duydum', 'kapı', 'kapi',
  'ses', 'göz', 'goz', 'gece', 'sabah', 'yavaşça', 'yavasca', 'sessizce', 'koştum',
  'kostum', 'dedi', 'fısıldadı', 'fisildadi', 'el', 'kalp', 'oda', 'sokak', 'ışık',
  'isik', 'karanlık', 'karanlik', 'hissettim', 'düşündüm', 'dusundum', 'durdu', 'şaşırdım',
]);

function buildEvaluationPrompt({ promptObj, text, analysis, lang = 'en' }) {
  const isTr = lang === 'tr';
  return `You are an expert cognitive writing and typing evaluator for "MindType", a real-time thought-speed typing app.
Analyze the user's spontaneous typed response in a single JSON object.

Context:
- Language: ${isTr ? 'Turkish (tr-TR)' : 'English (en-US)'}
- Category: ${promptObj.category}
- Prompt: "${promptObj.text}"
- Client Anti-Spam Telemetry: Total Words=${analysis.totalWords}, Valid Words=${analysis.validWords}, Suspect/Slang=${analysis.suspectWords}, Gibberish Filtered=${analysis.gibberishWords}

User's Typed Text:
"""
${text}
"""

Scoring Rules:
1. coherenceScore (integer 0-100): Measure grammatical flow, logical continuity, meaningful sentence formation, and absence of spam/filler. If the text is very short (<6 words) or mostly gibberish, score harshly (<35).
2. promptRelevance (integer 0-100): How well the response engages the prompt (for "thought-dump" / freeflow, score based on thematic focus and authentic stream-of-consciousness depth, typically 80-98 if coherent).
3. critique (string, max 28 words, ${isTr ? 'written in natural Turkish' : 'written in natural English'}): Crisp, constructive, specific critique noting flow, style, and any slips.
4. thoughtArchetype (string, 2-4 words, ${isTr ? 'written in Turkish, e.g. "Yıldırım Münazaracı", "Kadife Hikayeci", "Bilinç Akışı Şairi"' : 'e.g. "Lightning Debater", "Velvet Storyteller", "Stream-of-Consciousness Poet"'}).
5. vocabularyRating (one of: ${isTr ? '"Zengin", "İfadeli", "Akıcı", "Günlük", "Minimal"' : '"Rich", "Expressive", "Articulate", "Conversational", "Minimal"'}).

Return ONLY strict JSON matching this exact structure:
{
  "coherenceScore": 92,
  "promptRelevance": 95,
  "critique": "${isTr ? 'Akıcı ve net bir savunma, yalnızca 1-2 ufak yazım kayması var.' : 'Crisp arguments with strong natural flow. Only 2 minor syntactic slips.'}",
  "thoughtArchetype": "${isTr ? 'Yıldırım Münazaracı' : 'Lightning Debater'}",
  "vocabularyRating": "${isTr ? 'Zengin' : 'Rich'}"
}`;
}

function parseStrictJson(rawText, lang = 'en') {
  if (!rawText) throw new Error('Empty AI response');
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('No JSON object found in response');
  const parsed = JSON.parse(candidate.slice(start, end + 1));

  const clamp = (n, fallback) => {
    const num = Number(n);
    if (Number.isNaN(num)) return fallback;
    return Math.max(0, Math.min(100, Math.round(num)));
  };

  const validVocab =
    lang === 'tr'
      ? ['Zengin', 'İfadeli', 'Akıcı', 'Günlük', 'Minimal']
      : ['Rich', 'Expressive', 'Articulate', 'Conversational', 'Minimal'];

  return {
    coherenceScore: clamp(parsed.coherenceScore, 75),
    promptRelevance: clamp(parsed.promptRelevance, 75),
    critique:
      typeof parsed.critique === 'string' && parsed.critique.trim()
        ? parsed.critique.trim()
        : lang === 'tr'
          ? 'Düzenli bir tempo ile akıcı düşünce aktarımı.'
          : 'Natural thought cadence with steady momentum.',
    thoughtArchetype:
      typeof parsed.thoughtArchetype === 'string' && parsed.thoughtArchetype.trim()
        ? parsed.thoughtArchetype.trim()
        : lang === 'tr'
          ? 'Hızlı Düşünür'
          : 'Rapid Thinker',
    vocabularyRating: validVocab.includes(parsed.vocabularyRating)
      ? parsed.vocabularyRating
      : lang === 'tr'
        ? 'Akıcı'
        : 'Articulate',
  };
}

async function callGemini({ apiKey, model, evalPrompt, lang = 'en' }) {
  const targetModel = model || 'gemini-2.0-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    targetModel
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: evalPrompt }] }],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Gemini API ${res.status}: ${errText.slice(0, 140)}`);
  }

  const data = await res.json();
  const content = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  return parseStrictJson(content, lang);
}

async function callOpenAI({ apiKey, model, evalPrompt, lang = 'en' }) {
  const targetModel = model || 'gpt-4o-mini';
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: targetModel,
      temperature: 0.3,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: 'You output strictly valid JSON evaluating spontaneous typing tests.',
        },
        {
          role: 'user',
          content: evalPrompt,
        },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`OpenAI API ${res.status}: ${errText.slice(0, 140)}`);
  }

  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  return parseStrictJson(content, lang);
}

/**
 * High-fidelity local heuristic evaluator when no API key is set or as fallback.
 */
export function simulateAIEvaluation({ promptObj, text, analysis, rawWpm = 0, lang = 'en' }) {
  const isTr = lang === 'tr';
  const wordTokens = analysis.tokens.filter((t) => t.type === 'word');
  const cleanWords = wordTokens.map((t) => normalizeWord(t.text, lang)).filter(Boolean);
  const totalWords = analysis.totalWords;
  const validWords = analysis.validWords;
  const suspectWords = analysis.suspectWords;
  const gibberishWords = analysis.gibberishWords;

  if (totalWords === 0) {
    return {
      coherenceScore: 0,
      promptRelevance: 0,
      critique: isTr
        ? 'Süre dolmadan önce hiç kelime yazılmadı.'
        : 'No words were recorded before the session ended.',
      thoughtArchetype: isTr ? 'Sessiz Gözlemci' : 'Silent Observer',
      vocabularyRating: 'Minimal',
    };
  }

  const validRatio = validWords / totalWords;
  const gibberishRatio = gibberishWords / totalWords;
  const uniqueWords = new Set(cleanWords);
  const ttr = uniqueWords.size / Math.max(cleanWords.length, 1);

  let connectorCount = 0;
  let debateHits = 0;
  let storyHits = 0;
  let longWordCount = 0;

  for (const w of cleanWords) {
    const asciiW = isTr ? toAsciiTurkish(w) : w;
    if (
      isTr
        ? LOGICAL_CONNECTORS_TR.has(w) || LOGICAL_CONNECTORS_TR.has(asciiW)
        : LOGICAL_CONNECTORS.has(w)
    ) {
      connectorCount += 1;
    }
    if (
      isTr
        ? DEBATE_MARKERS_TR.has(w) || DEBATE_MARKERS_TR.has(asciiW)
        : DEBATE_MARKERS.has(w)
    ) {
      debateHits += 1;
    }
    if (
      isTr
        ? STORY_MARKERS_TR.has(w) || STORY_MARKERS_TR.has(asciiW)
        : STORY_MARKERS.has(w)
    ) {
      storyHits += 1;
    }
    if (w.length >= 7) longWordCount += 1;
  }

  const bigrams = new Set();
  for (let i = 1; i < cleanWords.length; i++) {
    bigrams.add(`${cleanWords[i - 1]}_${cleanWords[i]}`);
  }
  const bigramVariety =
    cleanWords.length > 1 ? bigrams.size / (cleanWords.length - 1) : 1;

  const sentencePunctCount = (text.match(/[.!?;:,—]/g) || []).length;

  let coherence = 48 + validRatio * 40;
  coherence -= gibberishRatio * 55;
  coherence -= (suspectWords / totalWords) * 14;

  if (totalWords >= 12) coherence += 5;
  if (totalWords >= 25) coherence += 4;
  if (connectorCount >= 1) coherence += Math.min(7, connectorCount * 2.5);
  if (sentencePunctCount >= 2) coherence += 3;
  if (ttr >= 0.62 && totalWords >= 10) coherence += 4;

  if (totalWords < 5) coherence -= 24;
  else if (totalWords < 9) coherence -= 10;
  if (bigramVariety < 0.65 && totalWords >= 8) coherence -= 18;
  if (ttr < 0.42 && totalWords >= 10) coherence -= 16;

  const coherenceScore = Math.max(8, Math.min(99, Math.round(coherence)));

  const activeStopWords = isTr ? STOP_WORDS_TR : STOP_WORDS;
  const promptWords = new Set(
    (isTr ? toAsciiTurkish(promptObj.text) : promptObj.text.toLowerCase())
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !activeStopWords.has(w))
  );
  for (const kw of promptObj.keywords || []) {
    promptWords.add(isTr ? toAsciiTurkish(kw) : kw.toLowerCase());
  }

  let keywordOverlap = 0;
  for (const w of uniqueWords) {
    const checkW = isTr ? toAsciiTurkish(w) : w;
    if (promptWords.has(checkW)) {
      keywordOverlap += 1;
    } else {
      for (const pw of promptWords) {
        if (
          pw.length >= 4 &&
          checkW.length >= 4 &&
          (checkW.startsWith(pw.slice(0, 4)) || pw.startsWith(checkW.slice(0, 4)))
        ) {
          keywordOverlap += 0.7;
          break;
        }
      }
    }
  }

  let relevance = 65;
  if (promptObj.category === 'thought-dump' || promptObj.isFreeflow) {
    relevance = 82 + Math.min(15, validRatio * 10 + (totalWords >= 15 ? 5 : 0));
    if (keywordOverlap > 0) relevance += 2;
  } else if (promptObj.category === 'quick-debates') {
    relevance =
      56 +
      Math.min(26, keywordOverlap * 9) +
      Math.min(12, debateHits * 4) +
      (connectorCount >= 1 ? 5 : 0);
  } else {
    relevance =
      56 +
      Math.min(26, keywordOverlap * 9) +
      Math.min(12, storyHits * 4) +
      (connectorCount >= 1 ? 4 : 0);
  }

  if (gibberishRatio > 0.35) relevance -= 30;
  if (totalWords < 5) relevance -= 20;

  const promptRelevance = Math.max(12, Math.min(99, Math.round(relevance)));

  const complexRatio = longWordCount / Math.max(totalWords, 1);
  let vocabularyRating = isTr ? 'Günlük' : 'Conversational';
  if (totalWords < 6 || validRatio < 0.5) {
    vocabularyRating = 'Minimal';
  } else if ((ttr >= 0.78 && complexRatio >= 0.22) || (complexRatio >= 0.28 && totalWords >= 15)) {
    vocabularyRating = isTr ? 'Zengin' : 'Rich';
  } else if (ttr >= 0.68 && complexRatio >= 0.14) {
    vocabularyRating = isTr ? 'İfadeli' : 'Expressive';
  } else if (ttr >= 0.56) {
    vocabularyRating = isTr ? 'Akıcı' : 'Articulate';
  }

  let thoughtArchetype = isTr ? 'Düşünce Koşucusu' : 'Thought Sprinter';
  if (gibberishRatio >= 0.3 || coherenceScore < 45) {
    thoughtArchetype = isTr ? 'Kaotik Tuş Avcısı' : 'Chaotic Key Masher';
  } else if (promptObj.category === 'quick-debates') {
    if (rawWpm >= 65 && coherenceScore >= 85) {
      thoughtArchetype = isTr ? 'Yıldırım Münazaracı' : 'Lightning Debater';
    } else if (coherenceScore >= 85) {
      thoughtArchetype = isTr ? 'Keskin Diyalektikçi' : 'Precision Dialectician';
    } else if (rawWpm >= 55) {
      thoughtArchetype = isTr ? 'Seri Savunucu' : 'Rapid-Fire Advocate';
    } else {
      thoughtArchetype = isTr ? 'Soğukkanlı Düşünür' : 'Deliberate Philosopher';
    }
  } else if (promptObj.category === 'story-sparks') {
    if (rawWpm >= 65 && coherenceScore >= 82) {
      thoughtArchetype = isTr ? 'Kadife Hikayeci' : 'Velvet Storyteller';
    } else if (
      vocabularyRating === 'Rich' ||
      vocabularyRating === 'Expressive' ||
      vocabularyRating === 'Zengin' ||
      vocabularyRating === 'İfadeli'
    ) {
      thoughtArchetype = isTr ? 'Hızlı Evren Kurucusu' : 'Worldbuilder Flash';
    } else if (rawWpm >= 50) {
      thoughtArchetype = isTr ? 'Anlatı Sprinteri' : 'Narrative Sprinter';
    } else {
      thoughtArchetype = isTr ? 'Sahne Mimarı' : 'Scene Architect';
    }
  } else {
    if (rawWpm >= 65 && coherenceScore >= 82) {
      thoughtArchetype = isTr ? 'Bilinç Akışı Ustası' : 'Stream-of-Consciousness Ace';
    } else if (vocabularyRating === 'Rich' || vocabularyRating === 'Zengin') {
      thoughtArchetype = isTr ? 'Bilinç Akışı Şairi' : 'Stream-of-Consciousness Poet';
    } else if (coherenceScore >= 82) {
      thoughtArchetype = isTr ? 'Berrak Serbest Yazar' : 'Lucid Freeflower';
    } else {
      thoughtArchetype = isTr ? 'Doğal Fikir Dökücü' : 'Candid Brain-Dumper';
    }
  }

  const notes = [];
  if (isTr) {
    if (coherenceScore >= 88) {
      if (promptObj.category === 'quick-debates') {
        notes.push('Keskin argümanlar ve doğal bir akış.');
      } else if (promptObj.category === 'story-sparks') {
        notes.push('Canlı bir tempo ve tutarlı sahne kurgusu.');
      } else {
        notes.push('Kesintisiz ve berrak bir düşünce akışı.');
      }
    } else if (coherenceScore >= 70) {
      notes.push('Sağlam temel fikirler ve anlaşılır bir anlatım temposu.');
    } else if (coherenceScore >= 45) {
      notes.push('Akış yer yer kopuyor; daha net geçişler tutarlılığı artıracaktır.');
    } else {
      notes.push('Yoğun gürültü veya aşırı kısalık anlam bütünlüğünü zayıflattı.');
    }

    if (gibberishWords > 0 && suspectWords > 0) {
      notes.push(`${gibberishWords} spam/anlamsız kelime elendi ve ${suspectWords} şüpheli yazım tespit edildi.`);
    } else if (gibberishWords > 0) {
      notes.push(`${gibberishWords} anlamsız/tekrar kelimesi anti-spam kurallarıyla düşüldü.`);
    } else if (suspectWords > 0) {
      notes.push(`Sadece ${suspectWords} ufak yazım veya argo sapması görüldü.`);
    } else if (connectorCount >= 2) {
      notes.push('Yüksek hızda mantıksal bağlaç kullanımı çok başarılı.');
    } else if (totalWords >= 20) {
      notes.push('Tüm oturum boyunca sıfır spam ile temiz yazım.');
    }
  } else {
    if (coherenceScore >= 88) {
      if (promptObj.category === 'quick-debates') {
        notes.push('Crisp argumentation with sharp natural flow.');
      } else if (promptObj.category === 'story-sparks') {
        notes.push('Vivid momentum and cohesive scene progression.');
      } else {
        notes.push('Smooth, uninterrupted stream of thought with strong clarity.');
      }
    } else if (coherenceScore >= 70) {
      notes.push('Solid core ideas with readable conversational pacing.');
    } else if (coherenceScore >= 45) {
      notes.push('Fragmented cadence; tighter transitions would boost clarity.');
    } else {
      notes.push('Heavy noise or brevity interrupted coherent thought formation.');
    }

    if (gibberishWords > 0 && suspectWords > 0) {
      notes.push(
        `${gibberishWords} spam/mash token${gibberishWords > 1 ? 's' : ''} filtered and ${suspectWords} minor slip${suspectWords > 1 ? 's' : ''} spotted.`
      );
    } else if (gibberishWords > 0) {
      notes.push(
        `${gibberishWords} gibberish/repetition token${gibberishWords > 1 ? 's' : ''} penalized by anti-spam rules.`
      );
    } else if (suspectWords > 0) {
      notes.push(
        `Only ${suspectWords} minor spelling or slang slip${suspectWords > 1 ? 's' : ''}.`
      );
    } else if (connectorCount >= 2) {
      notes.push('Great use of logical connectors to bridge ideas at speed.');
    } else if (totalWords >= 20) {
      notes.push('Clean zero-spam keystrokes across the entire run.');
    }
  }

  return {
    coherenceScore,
    promptRelevance,
    critique: notes.join(' '),
    thoughtArchetype,
    vocabularyRating,
  };
}

/**
 * Evaluates completed text using configured live AI provider or high-fidelity local simulator.
 */
export async function evaluateThoughts({
  promptObj,
  text,
  analysis,
  keystrokes,
  elapsedSeconds,
  lang = 'en',
}) {
  const config = getAIConfig();
  const baseScores = calculateScores({
    keystrokes,
    elapsedSeconds,
    validWords: analysis.validWords,
    totalWords: analysis.totalWords,
    coherenceScore: 100,
  });

  let aiResult = null;
  let source = 'local-simulator';
  let fallbackNotice = null;

  if (config.provider !== 'local' && config.apiKey) {
    const evalPrompt = buildEvaluationPrompt({ promptObj, text, analysis, lang });
    try {
      if (config.provider === 'gemini') {
        aiResult = await callGemini({
          apiKey: config.apiKey,
          model: config.model,
          evalPrompt,
          lang,
        });
        source = 'gemini';
      } else if (config.provider === 'openai') {
        aiResult = await callOpenAI({
          apiKey: config.apiKey,
          model: config.model,
          evalPrompt,
          lang,
        });
        source = 'openai';
      }
    } catch (err) {
      fallbackNotice = `Live ${config.provider === 'gemini' ? 'Gemini' : 'OpenAI'} call failed (${err.message}); used local neural evaluator.`;
      aiResult = null;
    }
  }

  if (!aiResult) {
    await new Promise((r) => setTimeout(r, 420));
    aiResult = simulateAIEvaluation({
      promptObj,
      text,
      analysis,
      rawWpm: baseScores.rawWpm,
      lang,
    });
  }

  const finalScores = calculateScores({
    keystrokes,
    elapsedSeconds,
    validWords: analysis.validWords,
    totalWords: analysis.totalWords,
    coherenceScore: aiResult.coherenceScore,
  });

  return {
    ...aiResult,
    ...finalScores,
    source,
    fallbackNotice,
  };
}
