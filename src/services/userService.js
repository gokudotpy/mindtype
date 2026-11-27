const USERS_KEY = 'mindtype_users';
const CURRENT_USER_KEY = 'mindtype_current_user';
const RECORDS_KEY = 'mindtype_records';
const DEVICE_SECRET_KEY = 'mindtype_device_secret';
const LOGIN_ATTEMPTS_KEY = 'mindtype_login_attempts';
const QUICK_USERNAME_KEY = 'mindtype_quick_username';

const PBKDF2_ITERATIONS = 100000;
const HASH_ALGO = 'PBKDF2-SHA256-100k';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 60 * 1000; // 60 seconds

const AVATAR_COLORS = ['amber', 'emerald', 'sky', 'violet', 'rose'];

// Blocks SQL injection tokens and HTML/XSS tag injections on auth inputs
const SQLI_XSS_PATTERN =
  /('|"|--|\/\*|\*\/|;\s*(drop|delete|insert|update|alter|create|exec|union|select)\b|\b(union\s+select|or\s+1\s*=\s*1|and\s+1\s*=\s*1|xp_cmdshell)\b|<script|<\/?[a-z][\s\S]*?>|[<>])/i;

// Fallback store only used in non-browser unit-test environments
const memoryStorage = new Map();

function getStorage() {
  if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
    return globalThis.localStorage;
  }
  return {
    getItem: (k) => (memoryStorage.has(k) ? memoryStorage.get(k) : null),
    setItem: (k, v) => memoryStorage.set(k, String(v)),
    removeItem: (k) => memoryStorage.delete(k),
  };
}

function readJson(key, fallback) {
  try {
    const raw = getStorage().getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    getStorage().setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
  const clean = (hex || '').trim();
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16) || 0;
  }
  return out;
}

function generateSalt(byteLength = 16) {
  const bytes = new Uint8Array(byteLength);
  globalThis.crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

/**
 * Constant-time string comparison to prevent timing side-channel leaks.
 */
export function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i++) {
    const codeA = i < a.length ? a.charCodeAt(i) : 0;
    const codeB = i < b.length ? b.charCodeAt(i) : 0;
    diff |= codeA ^ codeB;
  }
  return diff === 0;
}

// Synchronous FIPS 180-4 SHA-256 + RFC 2104 HMAC-SHA256 for signed sessions & record integrity
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function sha256Bytes(inputBytes) {
  const bitLen = inputBytes.length * 8;
  const paddedLen = Math.ceil((inputBytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(inputBytes);
  padded[inputBytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const w = new Uint32Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }

  const digest = new Uint8Array(32);
  const outView = new DataView(digest.buffer);
  for (let i = 0; i < 8; i++) {
    outView.setUint32(i * 4, H[i], false);
  }
  return digest;
}

function hmacSha256Hex(secretHex, message) {
  const encoder = new TextEncoder();
  let keyBytes = hexToBytes(secretHex);
  if (keyBytes.length > 64) {
    keyBytes = sha256Bytes(keyBytes);
  }
  const blockKey = new Uint8Array(64);
  blockKey.set(keyBytes);

  const oKeyPad = new Uint8Array(64);
  const iKeyPad = new Uint8Array(64);
  for (let i = 0; i < 64; i++) {
    oKeyPad[i] = blockKey[i] ^ 0x5c;
    iKeyPad[i] = blockKey[i] ^ 0x36;
  }

  const msgBytes = encoder.encode(message);
  const innerInput = new Uint8Array(64 + msgBytes.length);
  innerInput.set(iKeyPad);
  innerInput.set(msgBytes, 64);
  const innerHash = sha256Bytes(innerInput);

  const outerInput = new Uint8Array(64 + 32);
  outerInput.set(oKeyPad);
  outerInput.set(innerHash, 64);
  return bytesToHex(sha256Bytes(outerInput));
}

function getDeviceSecret() {
  const existing = getStorage().getItem(DEVICE_SECRET_KEY);
  if (existing && /^[a-f0-9]{64}$/i.test(existing)) {
    return existing;
  }
  const secret = generateSalt(32);
  getStorage().setItem(DEVICE_SECRET_KEY, secret);
  return secret;
}

async function derivePasswordHash(password, saltHex, iterations = PBKDF2_ITERATIONS) {
  const encoder = new TextEncoder();
  const keyMaterial = await globalThis.crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derivedBits = await globalThis.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: hexToBytes(saltHex),
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return bytesToHex(new Uint8Array(derivedBits));
}

function legacyHashPassword(password) {
  let h1 = 0xdeadbeef ^ password.length;
  let h2 = 0x41c6ce57 ^ password.length;
  for (let i = 0; i < password.length; i++) {
    const ch = password.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `mt_${(h2 >>> 0).toString(16)}_${(h1 >>> 0).toString(16)}`;
}

function assertSafeInput(value) {
  if (typeof value !== 'string') return;
  if (SQLI_XSS_PATTERN.test(value)) {
    throw new Error('Input contains disallowed characters or potential injection patterns.');
  }
}

function sanitizeText(value, maxLength = 240) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

function createSignedSession(userId) {
  const issuedAt = Date.now();
  const expiresAt = issuedAt + SESSION_TTL_MS;
  const sig = hmacSha256Hex(getDeviceSecret(), `${userId}:${issuedAt}:${expiresAt}`);
  writeJson(CURRENT_USER_KEY, { userId, issuedAt, expiresAt, sig });
}

function signRecord(rec) {
  return hmacSha256Hex(
    getDeviceSecret(),
    `${rec.id}:${rec.userId}:${rec.trueThoughtWpm}:${rec.coherenceScore}:${rec.createdAt}`
  );
}

function verifyRecord(rec) {
  if (!rec) return false;
  if (rec.isSeed || rec.isCloud) return true;
  if (typeof rec.integritySig !== 'string' || !/^[a-f0-9]{64}$/i.test(rec.integritySig)) {
    return false;
  }
  return timingSafeEqual(rec.integritySig, signRecord(rec));
}

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, passwordSalt, hashAlgo, ...safeUser } = user;
  return safeUser;
}

const SEED_RECORDS = [
  {
    id: 'seed-1',
    userId: 'seed-aria',
    username: 'aria_synapse',
    avatarColor: 'amber',
    trueThoughtWpm: 89,
    rawWpm: 94,
    netWpm: 92,
    coherenceScore: 97,
    promptRelevance: 96,
    thoughtArchetype: 'Lightning Debater',
    vocabularyRating: 'Rich',
    category: 'quick-debates',
    promptText: 'Is cereal soup? Defend your position in 40 words.',
    timerOption: 30,
    validWords: 46,
    totalWords: 47,
    gibberishWords: 0,
    elapsedSeconds: 30,
    textSnippet: 'Cereal is strictly a cold grain salad suspended in dairy broth; soup demands heat, savory intent, and culinary simmering.',
    createdAt: Date.now() - 86400000 * 5,
    isSeed: true,
  },
  {
    id: 'seed-2',
    userId: 'seed-kael',
    username: 'kael_vortex',
    avatarColor: 'emerald',
    trueThoughtWpm: 82,
    rawWpm: 88,
    netWpm: 86,
    coherenceScore: 95,
    promptRelevance: 94,
    thoughtArchetype: 'Velvet Storyteller',
    vocabularyRating: 'Expressive',
    category: 'story-sparks',
    promptText: 'You wake up and your dog starts speaking fluent French...',
    timerOption: 60,
    validWords: 85,
    totalWords: 87,
    gibberishWords: 0,
    elapsedSeconds: 60,
    textSnippet: 'Barnaby adjusted his collar, stared straight at the espresso machine, and sighed that my roast lacked Parisian soul.',
    createdAt: Date.now() - 86400000 * 4,
    isSeed: true,
  },
  {
    id: 'seed-3',
    userId: 'seed-nova',
    username: 'novakeys',
    avatarColor: 'sky',
    trueThoughtWpm: 77,
    rawWpm: 83,
    netWpm: 81,
    coherenceScore: 95,
    promptRelevance: 92,
    thoughtArchetype: 'Stream-of-Consciousness Ace',
    vocabularyRating: 'Rich',
    category: 'thought-dump',
    promptText: 'Pure Freeflow — No prompt, no rules. Type whatever is moving through your mind right now.',
    timerOption: 0,
    validWords: 64,
    totalWords: 65,
    gibberishWords: 0,
    elapsedSeconds: 48,
    textSnippet: 'Late-night rain on window glass always reminds me how fast quiet focus returns once notifications stay silent.',
    createdAt: Date.now() - 86400000 * 4 + 3600000,
    isSeed: true,
  },
  {
    id: 'seed-4',
    userId: 'seed-milo',
    username: 'milo_logic',
    avatarColor: 'violet',
    trueThoughtWpm: 73,
    rawWpm: 79,
    netWpm: 77,
    coherenceScore: 95,
    promptRelevance: 93,
    thoughtArchetype: 'Precision Dialectician',
    vocabularyRating: 'Articulate',
    category: 'quick-debates',
    promptText: 'Are tabs or spaces objectively superior, or does chaos reign? Argue fiercely.',
    timerOption: 30,
    validWords: 38,
    totalWords: 39,
    gibberishWords: 0,
    elapsedSeconds: 30,
    textSnippet: 'Tabs separate semantic indentation depth from visual width preferences, letting every developer choose their own comfort.',
    createdAt: Date.now() - 86400000 * 3,
    isSeed: true,
  },
  {
    id: 'seed-5',
    userId: 'seed-soren',
    username: 'soren_ink',
    avatarColor: 'rose',
    trueThoughtWpm: 69,
    rawWpm: 75,
    netWpm: 73,
    coherenceScore: 94,
    promptRelevance: 95,
    thoughtArchetype: 'Worldbuilder Flash',
    vocabularyRating: 'Rich',
    category: 'story-sparks',
    promptText: 'Every clock in the city stops at 11:42 AM, except the antique watch on your wrist...',
    timerOption: 60,
    validWords: 72,
    totalWords: 74,
    gibberishWords: 0,
    elapsedSeconds: 60,
    textSnippet: 'Pigeons hung mid-flap above the crosswalk while my grandfather’s brass second hand kept marching steadily backward.',
    createdAt: Date.now() - 86400000 * 2.5,
    isSeed: true,
  },
  {
    id: 'seed-6',
    userId: 'seed-lyra',
    username: 'lyra_flow',
    avatarColor: 'emerald',
    trueThoughtWpm: 65,
    rawWpm: 71,
    netWpm: 69,
    coherenceScore: 94,
    promptRelevance: 91,
    thoughtArchetype: 'Lucid Freeflower',
    vocabularyRating: 'Expressive',
    category: 'thought-dump',
    promptText: 'Describe your ideal unproductive Sunday in vivid, unapologetic detail.',
    timerOption: 60,
    validWords: 68,
    totalWords: 70,
    gibberishWords: 0,
    elapsedSeconds: 60,
    textSnippet: 'No alarms before ten, warm sourdough toast, a vinyl record spinning softly, and zero open browser tabs until dusk.',
    createdAt: Date.now() - 86400000 * 2,
    isSeed: true,
  },
  {
    id: 'seed-7',
    userId: 'seed-devon',
    username: 'devon_swift',
    avatarColor: 'amber',
    trueThoughtWpm: 61,
    rawWpm: 68,
    netWpm: 65,
    coherenceScore: 94,
    promptRelevance: 90,
    thoughtArchetype: 'Rapid-Fire Advocate',
    vocabularyRating: 'Articulate',
    category: 'quick-debates',
    promptText: 'If humanity had to delete one forever—coffee or music—which survives and why?',
    timerOption: 60,
    validWords: 63,
    totalWords: 66,
    gibberishWords: 0,
    elapsedSeconds: 60,
    textSnippet: 'Music survives without question because tea and sleep can replace caffeine, while nothing replaces a great chorus.',
    createdAt: Date.now() - 86400000 * 1.5,
    isSeed: true,
  },
  {
    id: 'seed-8',
    userId: 'seed-tessa',
    username: 'tessa_spark',
    avatarColor: 'sky',
    trueThoughtWpm: 56,
    rawWpm: 63,
    netWpm: 60,
    coherenceScore: 93,
    promptRelevance: 92,
    thoughtArchetype: 'Narrative Sprinter',
    vocabularyRating: 'Expressive',
    category: 'story-sparks',
    promptText: 'You open your fridge at 2 AM and find a tiny glowing door behind the oat milk...',
    timerOption: 30,
    validWords: 29,
    totalWords: 30,
    gibberishWords: 0,
    elapsedSeconds: 30,
    textSnippet: 'Warm amber light spilled over the leftover pasta, carrying the faint scent of cinnamon and cedarwood from inside.',
    createdAt: Date.now() - 86400000,
    isSeed: true,
  },
  {
    id: 'seed-9',
    userId: 'seed-theo',
    username: 'theo_quill',
    avatarColor: 'violet',
    trueThoughtWpm: 52,
    rawWpm: 59,
    netWpm: 56,
    coherenceScore: 93,
    promptRelevance: 89,
    thoughtArchetype: 'Deliberate Philosopher',
    vocabularyRating: 'Conversational',
    category: 'quick-debates',
    promptText: "Are audiobooks 'reading' or 'listening'? Take a firm stance.",
    timerOption: 30,
    validWords: 27,
    totalWords: 28,
    gibberishWords: 0,
    elapsedSeconds: 30,
    textSnippet: 'The brain decodes the exact same narrative structures either way; storytelling began around campfires long before print.',
    createdAt: Date.now() - 3600000 * 14,
    isSeed: true,
  },
  {
    id: 'seed-10',
    userId: 'seed-ivy',
    username: 'ivy_drift',
    avatarColor: 'rose',
    trueThoughtWpm: 47,
    rawWpm: 54,
    netWpm: 51,
    coherenceScore: 92,
    promptRelevance: 90,
    thoughtArchetype: 'Candid Brain-Dumper',
    vocabularyRating: 'Conversational',
    category: 'thought-dump',
    promptText: 'Describe a small, underrated moment that always puts you in a good mood.',
    timerOption: 0,
    validWords: 37,
    totalWords: 39,
    gibberishWords: 0,
    elapsedSeconds: 45,
    textSnippet: 'Stepping outside right after a summer storm when the pavement cools down and neighbors open their porch windows.',
    createdAt: Date.now() - 3600000 * 8,
    isSeed: true,
  },
];

function ensureSeededRecords() {
  const existing = readJson(RECORDS_KEY, null);
  if (Array.isArray(existing) && existing.length > 0) {
    return existing;
  }
  writeJson(RECORDS_KEY, SEED_RECORDS);
  return [...SEED_RECORDS];
}

export function getCurrentUser() {
  const session = readJson(CURRENT_USER_KEY, null);
  if (
    !session ||
    typeof session !== 'object' ||
    typeof session.userId !== 'string' ||
    typeof session.issuedAt !== 'number' ||
    typeof session.expiresAt !== 'number' ||
    typeof session.sig !== 'string'
  ) {
    if (getStorage().getItem(CURRENT_USER_KEY) !== null) {
      getStorage().removeItem(CURRENT_USER_KEY);
    }
    return null;
  }

  if (Date.now() > session.expiresAt) {
    getStorage().removeItem(CURRENT_USER_KEY);
    return null;
  }

  const expectedSig = hmacSha256Hex(
    getDeviceSecret(),
    `${session.userId}:${session.issuedAt}:${session.expiresAt}`
  );
  if (!timingSafeEqual(expectedSig, session.sig)) {
    getStorage().removeItem(CURRENT_USER_KEY);
    return null;
  }

  const users = readJson(USERS_KEY, []);
  const found = users.find((u) => u.id === session.userId);
  if (!found) {
    getStorage().removeItem(CURRENT_USER_KEY);
    return null;
  }
  return sanitizeUser(found);
}

export async function registerUser({ username, email, password, tagline = '' }) {
  assertSafeInput(username);
  assertSafeInput(email);
  assertSafeInput(tagline);

  const cleanUsername = (username || '').trim();
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPassword = password || '';
  const cleanTagline = sanitizeText(tagline, 60);

  if (cleanUsername.length < 3 || cleanUsername.length > 20) {
    throw new Error('Username must be between 3 and 20 characters.');
  }
  if (!/^[a-zA-Z0-9_.-]+$/.test(cleanUsername)) {
    throw new Error('Username can only contain letters, numbers, underscores, dots, or hyphens.');
  }
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (cleanPassword.length < 4) {
    throw new Error('Password must be at least 4 characters long.');
  }

  const users = readJson(USERS_KEY, []);
  if (users.some((u) => u.username.toLowerCase() === cleanUsername.toLowerCase())) {
    throw new Error('That username is already taken.');
  }
  if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    throw new Error('An account with that email already exists.');
  }

  const passwordSalt = generateSalt(16);
  const passwordHash = await derivePasswordHash(cleanPassword, passwordSalt, PBKDF2_ITERATIONS);

  const newUser = {
    id: `usr_${Date.now()}_${generateSalt(4)}`,
    username: cleanUsername,
    email: cleanEmail,
    passwordHash,
    passwordSalt,
    hashAlgo: HASH_ALGO,
    avatarColor: AVATAR_COLORS[users.length % AVATAR_COLORS.length],
    tagline: cleanTagline || 'Thinking at keystroke speed',
    createdAt: Date.now(),
  };

  users.push(newUser);
  writeJson(USERS_KEY, users);
  createSignedSession(newUser.id);

  return sanitizeUser(newUser);
}

export async function loginUser({ identifier, password }) {
  assertSafeInput(identifier);

  const cleanId = (identifier || '').trim().toLowerCase();
  const cleanPassword = password || '';

  if (!cleanId || !cleanPassword) {
    throw new Error('Enter both your username/email and password.');
  }

  const attemptsMap = readJson(LOGIN_ATTEMPTS_KEY, {});
  const attemptState = attemptsMap[cleanId] || { count: 0, lockedUntil: 0 };
  const now = Date.now();

  if (attemptState.lockedUntil && attemptState.lockedUntil > now) {
    const remainingSec = Math.ceil((attemptState.lockedUntil - now) / 1000);
    throw new Error(`Too many failed attempts. Account temporarily locked for ${remainingSec}s.`);
  }

  const users = readJson(USERS_KEY, []);
  const userIndex = users.findIndex(
    (u) => u.username.toLowerCase() === cleanId || u.email.toLowerCase() === cleanId
  );
  const user = userIndex >= 0 ? users[userIndex] : null;

  let authenticated = false;
  if (user) {
    if (user.hashAlgo === HASH_ALGO && user.passwordSalt) {
      const candidateHash = await derivePasswordHash(
        cleanPassword,
        user.passwordSalt,
        PBKDF2_ITERATIONS
      );
      authenticated = timingSafeEqual(candidateHash, user.passwordHash);
    } else if (typeof user.passwordHash === 'string' && user.passwordHash.startsWith('mt_')) {
      // Transparent migration of legacy hash on valid login
      const legacyHash = legacyHashPassword(cleanPassword);
      if (timingSafeEqual(legacyHash, user.passwordHash)) {
        authenticated = true;
        const newSalt = generateSalt(16);
        users[userIndex] = {
          ...user,
          passwordSalt: newSalt,
          passwordHash: await derivePasswordHash(cleanPassword, newSalt, PBKDF2_ITERATIONS),
          hashAlgo: HASH_ALGO,
        };
        writeJson(USERS_KEY, users);
      }
    }
  }

  if (!authenticated) {
    const nextCount = (attemptState.lockedUntil && attemptState.lockedUntil <= now ? 0 : attemptState.count) + 1;
    if (nextCount >= MAX_FAILED_ATTEMPTS) {
      attemptsMap[cleanId] = { count: 0, lockedUntil: now + LOCKOUT_MS };
      writeJson(LOGIN_ATTEMPTS_KEY, attemptsMap);
      throw new Error('Too many failed attempts. Account temporarily locked for 60s.');
    }
    attemptsMap[cleanId] = { count: nextCount, lockedUntil: 0 };
    writeJson(LOGIN_ATTEMPTS_KEY, attemptsMap);
    throw new Error('Invalid username/email or password.');
  }

  if (attemptsMap[cleanId]) {
    delete attemptsMap[cleanId];
    writeJson(LOGIN_ATTEMPTS_KEY, attemptsMap);
  }

  createSignedSession(user.id);
  return sanitizeUser(users[userIndex]);
}

export function logoutUser() {
  getStorage().removeItem(CURRENT_USER_KEY);
}

export function getQuickUsername() {
  return (getStorage().getItem(QUICK_USERNAME_KEY) || '').trim();
}

export function setQuickUsername(username) {
  assertSafeInput(username);
  const clean = (username || '').trim();
  if (!clean) {
    getStorage().removeItem(QUICK_USERNAME_KEY);
    return '';
  }
  if (clean.length < 2 || clean.length > 20 || !/^[a-zA-Z0-9_.-]+$/.test(clean)) {
    throw new Error(
      'Username must be 2–20 chars using letters, numbers, underscores, dots, or hyphens.'
    );
  }
  getStorage().setItem(QUICK_USERNAME_KEY, clean);
  return clean;
}

async function postRecordToCloud(record) {
  if (typeof fetch !== 'function' || typeof window === 'undefined') {
    return { synced: false, storageEngine: 'local' };
  }
  try {
    const res = await fetch('/api/leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
    if (!res.ok) return { synced: false, storageEngine: 'local' };
    const data = await res.json();
    return {
      synced: Boolean(data?.ok),
      storageEngine: data?.storageEngine || 'cloud',
    };
  } catch {
    return { synced: false, storageEngine: 'local' };
  }
}

export async function syncCloudLeaderboard() {
  if (typeof fetch !== 'function' || typeof window === 'undefined') {
    return { online: false, storageEngine: 'local', added: 0 };
  }
  try {
    const res = await fetch('/api/leaderboard', { cache: 'no-store' });
    if (!res.ok) return { online: false, storageEngine: 'local', added: 0 };
    const data = await res.json();
    if (!data?.ok || !Array.isArray(data.records)) {
      return { online: false, storageEngine: 'local', added: 0 };
    }

    const existing = ensureSeededRecords();
    const byId = new Map(existing.map((r) => [r.id, r]));
    let added = 0;

    for (const cloudRec of data.records) {
      if (!cloudRec?.id || !cloudRec?.username) continue;
      if (!byId.has(cloudRec.id)) {
        added += 1;
      }
      byId.set(cloudRec.id, {
        ...cloudRec,
        isCloud: true,
        isSeed: false,
      });
    }

    writeJson(RECORDS_KEY, Array.from(byId.values()));
    return {
      online: true,
      storageEngine: data.storageEngine || 'netlify-database',
      added,
    };
  } catch {
    return { online: false, storageEngine: 'local', added: 0 };
  }
}

function buildRecordObject({ userId, username, avatarColor, resultData }) {
  const { promptObj, analysis, evaluation, timerOption, elapsedSeconds, text } = resultData;
  const snippet = sanitizeText(text || '', 160);
  const createdAt = Date.now();
  const id = `rec_${createdAt}_${generateSalt(4)}`;

  const record = {
    id,
    userId,
    username,
    avatarColor: avatarColor || 'amber',
    trueThoughtWpm: evaluation.trueThoughtWpm,
    rawWpm: evaluation.rawWpm,
    netWpm: evaluation.netWpm,
    coherenceScore: evaluation.coherenceScore,
    promptRelevance: evaluation.promptRelevance,
    thoughtArchetype: sanitizeText(evaluation.thoughtArchetype || 'Rapid Thinker', 60),
    vocabularyRating: sanitizeText(evaluation.vocabularyRating || 'Articulate', 30),
    category: promptObj.category,
    promptText: sanitizeText(promptObj.text || '', 240),
    timerOption,
    validWords: analysis.validWords,
    totalWords: analysis.totalWords,
    gibberishWords: analysis.gibberishWords,
    elapsedSeconds: Number(elapsedSeconds.toFixed(1)),
    textSnippet: snippet,
    createdAt,
    isSeed: false,
  };
  record.integritySig = signRecord(record);
  return record;
}

export async function saveRunRecord({ user, resultData }) {
  if (!user || !resultData?.evaluation) {
    throw new Error('Valid user and test result are required.');
  }

  const records = ensureSeededRecords();
  const previousUserBest = records
    .filter((r) => r.userId === user.id && verifyRecord(r))
    .reduce((max, r) => Math.max(max, r.trueThoughtWpm), 0);

  const newRecord = buildRecordObject({
    userId: user.id,
    username: user.username,
    avatarColor: user.avatarColor || 'amber',
    resultData,
  });

  records.push(newRecord);
  writeJson(RECORDS_KEY, records);

  const cloudRes = await postRecordToCloud(newRecord);
  if (cloudRes.synced) {
    await syncCloudLeaderboard();
  }

  const board = getLeaderboard({ category: 'all', timerOption: 'all', bestPerUser: true });
  const rankIdx = board.findIndex((entry) => entry.userId === user.id);

  return {
    record: newRecord,
    rank: rankIdx >= 0 ? rankIdx + 1 : board.length,
    totalPlayers: board.length,
    isPersonalBest: resultData.evaluation.trueThoughtWpm > previousUserBest,
    syncedToCloud: cloudRes.synced,
    storageEngine: cloudRes.storageEngine,
  };
}

export async function saveQuickScore({ username, resultData }) {
  if (!resultData?.evaluation) {
    throw new Error('Test result is required.');
  }

  const cleanUsername = setQuickUsername(username);
  if (!cleanUsername) {
    throw new Error('Please enter a username to save your score.');
  }

  const userId = `quick_${cleanUsername.toLowerCase()}`;
  const colorIdx =
    cleanUsername.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0) %
    AVATAR_COLORS.length;

  const records = ensureSeededRecords();
  const previousBest = records
    .filter((r) => r.userId === userId && verifyRecord(r))
    .reduce((max, r) => Math.max(max, r.trueThoughtWpm), 0);

  const newRecord = buildRecordObject({
    userId,
    username: cleanUsername,
    avatarColor: AVATAR_COLORS[colorIdx],
    resultData,
  });

  records.push(newRecord);
  writeJson(RECORDS_KEY, records);

  const cloudRes = await postRecordToCloud(newRecord);
  if (cloudRes.synced) {
    await syncCloudLeaderboard();
  }

  const board = getLeaderboard({ category: 'all', timerOption: 'all', bestPerUser: true });
  const rankIdx = board.findIndex((entry) => entry.userId === userId);

  return {
    record: newRecord,
    rank: rankIdx >= 0 ? rankIdx + 1 : board.length,
    totalPlayers: board.length,
    isPersonalBest: resultData.evaluation.trueThoughtWpm > previousBest,
    syncedToCloud: cloudRes.synced,
    storageEngine: cloudRes.storageEngine,
  };
}

export function getLeaderboard({
  category = 'all',
  timerOption = 'all',
  bestPerUser = true,
} = {}) {
  const all = ensureSeededRecords();

  const filtered = all.filter((rec) => {
    if (!verifyRecord(rec)) return false;
    if (category !== 'all' && rec.category !== category) return false;
    if (timerOption !== 'all' && Number(rec.timerOption) !== Number(timerOption)) return false;
    return true;
  });

  const compareRecords = (a, b) => {
    if (b.trueThoughtWpm !== a.trueThoughtWpm) return b.trueThoughtWpm - a.trueThoughtWpm;
    if (b.coherenceScore !== a.coherenceScore) return b.coherenceScore - a.coherenceScore;
    if (b.netWpm !== a.netWpm) return b.netWpm - a.netWpm;
    return b.createdAt - a.createdAt;
  };

  if (!bestPerUser) {
    return [...filtered].sort(compareRecords);
  }

  const bestMap = new Map();
  for (const rec of filtered) {
    const existing = bestMap.get(rec.userId);
    if (!existing || compareRecords(rec, existing) < 0) {
      bestMap.set(rec.userId, rec);
    }
  }

  return Array.from(bestMap.values()).sort(compareRecords);
}

export function getUserRecords(userId) {
  if (!userId) {
    return {
      records: [],
      stats: {
        totalRuns: 0,
        bestTrueWpm: 0,
        avgTrueWpm: 0,
        avgCoherence: 0,
        totalValidWords: 0,
        topArchetype: '—',
      },
    };
  }

  const all = ensureSeededRecords();
  const userRuns = all
    .filter((r) => r.userId === userId && verifyRecord(r))
    .sort((a, b) => b.createdAt - a.createdAt);

  if (userRuns.length === 0) {
    return {
      records: [],
      stats: {
        totalRuns: 0,
        bestTrueWpm: 0,
        avgTrueWpm: 0,
        avgCoherence: 0,
        totalValidWords: 0,
        topArchetype: '—',
      },
    };
  }

  let bestTrueWpm = 0;
  let sumTrueWpm = 0;
  let sumCoherence = 0;
  let totalValidWords = 0;
  const archetypeCounts = new Map();

  for (const r of userRuns) {
    if (r.trueThoughtWpm > bestTrueWpm) bestTrueWpm = r.trueThoughtWpm;
    sumTrueWpm += r.trueThoughtWpm;
    sumCoherence += r.coherenceScore;
    totalValidWords += r.validWords || 0;
    archetypeCounts.set(r.thoughtArchetype, (archetypeCounts.get(r.thoughtArchetype) || 0) + 1);
  }

  let topArchetype = userRuns[0].thoughtArchetype;
  let topCount = 0;
  for (const [name, count] of archetypeCounts.entries()) {
    if (count > topCount) {
      topArchetype = name;
      topCount = count;
    }
  }

  return {
    records: userRuns,
    stats: {
      totalRuns: userRuns.length,
      bestTrueWpm,
      avgTrueWpm: Math.round(sumTrueWpm / userRuns.length),
      avgCoherence: Math.round(sumCoherence / userRuns.length),
      totalValidWords,
      topArchetype,
    },
  };
}

export function deleteUserRecord(recordId, userId) {
  const all = ensureSeededRecords();
  const updated = all.filter((r) => !(r.id === recordId && r.userId === userId));
  writeJson(RECORDS_KEY, updated);
  return getUserRecords(userId);
}
