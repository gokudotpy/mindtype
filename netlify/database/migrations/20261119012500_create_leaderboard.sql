CREATE TABLE IF NOT EXISTS leaderboard_scores (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  username TEXT NOT NULL,
  avatar_color TEXT NOT NULL DEFAULT 'amber',
  true_thought_wpm INTEGER NOT NULL,
  raw_wpm INTEGER NOT NULL,
  net_wpm INTEGER NOT NULL,
  coherence_score INTEGER NOT NULL,
  prompt_relevance INTEGER NOT NULL,
  thought_archetype TEXT NOT NULL,
  vocabulary_rating TEXT NOT NULL,
  category TEXT NOT NULL,
  prompt_text TEXT NOT NULL,
  timer_option INTEGER NOT NULL DEFAULT 30,
  valid_words INTEGER NOT NULL DEFAULT 0,
  total_words INTEGER NOT NULL DEFAULT 0,
  gibberish_words INTEGER NOT NULL DEFAULT 0,
  elapsed_seconds REAL NOT NULL DEFAULT 30,
  text_snippet TEXT NOT NULL DEFAULT '',
  created_at BIGINT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_leaderboard_scores_wpm ON leaderboard_scores (true_thought_wpm DESC);
