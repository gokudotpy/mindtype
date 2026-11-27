# MindType — Real-Time Thought-Speed Typing

> **Live Demo:** [mindtype-live.netlify.app](https://mindtype-live.netlify.app)

Traditional typing apps (like Monkeytype or 10FastFingers) measure reading and copying speed. **MindType** measures real-world **thought-to-keystroke speed**: you respond spontaneously to prompts or write in freeflow mode, while a **0ms client-side anti-spam engine** validates every word in real time and a **single post-test AI call** evaluates coherence, prompt relevance, and calculates your **True Thought WPM**.

---

## Key Features

- **Bilingual Support (`TR | EN`):** Full English and Turkish typing arenas, 68 built-in prompts (34 English + 34 Turkish), localized UI, and language-aware AI scoring.
- **0ms Client-Side Anti-Spam & Morphology Engine:**
  - Embedded English (7,500+ words) and Turkish (2,900+ roots) dictionaries with multi-layer suffix resolution (`-ed`, `-ing`, `-ly`, `-ment`, plus Turkish agglutinative suffixes & consonant softening).
  - ASCII-keyboard tolerance for Turkish (`dusunuyorum` → `düşünüyorum`, `sogansiz` → `soğansız`).
  - Real-time detection for keyboard mash, `>4` consecutive consonants (with valid exceptions like `lengths`/`strengths`), `>2` consecutive identical letters, overlong tokens, 3x consecutive word repeats, and 2-word repetition loops.
  - Inline wavy highlights (`valid`, `suspect`, `gibberish`) with hover explanations and live accuracy HUD.
- **Distraction-Free Typing UX:**
  - Three prompt categories: **Quick Debates**, **Story Sparks**, and **Thought Dump (Freeflow)**.
  - Timer modes: `30s`, `60s`, and `Free` (`Enter` to submit, `Shift + Enter` for newline).
  - Quick restart shortcut: `Tab + Enter` (`Tab` again or `Esc` to cancel).
- **Single-Call Post-Test AI Evaluation:**
  - Supports **Google Gemini** and **OpenAI** via user-supplied API keys (stored locally in `localStorage`) with strict JSON output (`coherenceScore`, `promptRelevance`, `critique`, `thoughtArchetype`, `vocabularyRating`).
  - Built-in **Local Neural Simulator** fallback so the app works out of the box with zero API keys or cost.
- **Shared Cloud Leaderboard & Flexible Identity:**
  - Serverless `/api/leaderboard` endpoint backed by **Netlify Database (PostgreSQL)** with parameterized queries (`@netlify/database`) and automatic **Netlify Blobs** fallback.
  - Quick **no-login username + score saving** alongside full client-side Sign Up / Log In accounts secured with `PBKDF2-HMAC-SHA256` (100,000 iterations + random 128-bit salt), constant-time comparisons, HMAC-SHA256 signed sessions, injection guards, and brute-force lockout.
- **Rich Results Screen:**
  - Prominent **True Thought WPM** formula breakdown, animated progress bars, session WPM sparkline, annotated full-text transcript review, and copyable **Share Score Card**.

---

## True Thought WPM Formula

```text
Raw WPM          = (Keystrokes / 5) / Minutes
Net WPM          = Raw WPM × (Valid Words / Total Words)
True Thought WPM = Net WPM × (Coherence Score / 100)
```

---

## Tech Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS 3, Lucide Icons, Canvas Confetti
- **Backend & Database:** Netlify Functions (TypeScript `.mts`), Netlify Database (PostgreSQL via `@netlify/database`), Netlify Blobs (`@netlify/blobs`)
- **AI Providers (Optional):** Google Gemini API, OpenAI API, plus built-in local heuristic evaluator

---

## Project Structure

```text
├── index.html
├── netlify.toml
├── netlify/
│   ├── database/migrations/
│   │   └── 20261119012500_create_leaderboard.sql
│   └── functions/
│       └── leaderboard.mts          # /api/leaderboard (Postgres + Blobs fallback)
└── src/
    ├── App.jsx                      # Main state, language toggle, modals & game loop
    ├── components/
    │   ├── TypingArena.jsx          # Distraction-free editor, live HUD & shortcuts
    │   ├── ResultsScreen.jsx        # True Thought WPM breakdown, transcript & share card
    │   ├── LeaderboardModal.jsx     # Global cloud leaderboard & personal history
    │   ├── AuthModal.jsx            # Sign up / log in & profile stats
    │   └── ApiKeyModal.jsx          # Local simulator / Gemini / OpenAI switcher
    ├── data/
    │   └── prompts.js               # 68 prompts across EN & TR
    ├── services/
    │   ├── aiService.js             # Post-test AI evaluation + local fallback
    │   └── userService.js           # PBKDF2 auth, signed sessions, quick save & cloud sync
    └── utils/
        ├── dictionary.js            # EN/TR embedded dictionaries & suffix engines
        └── antiSpam.js              # 0ms real-time validation & WPM calculation
```

---

## Getting Started Locally

### Prerequisites
- Node.js 20+

### Installation & Dev Server

```bash
git clone https://github.com/gokudotpy/mindtype.git
cd mindtype
npm install
npm run dev
```

*(On Windows PowerShell with restricted script policies, use `npm.cmd install` and `npm.cmd run dev`.)*

### Production Build

```bash
npm run build
npm run preview
```

---

## Deployment

This project is configured for one-step deployment on **Netlify** via [netlify.toml](./netlify.toml):
- **Build command:** `npm run build`
- **Publish directory:** `dist`
- **Functions directory:** `netlify/functions`
- **Database migrations:** `netlify/database/migrations` (automatically applied on Netlify deploy when `@netlify/database` is installed)
