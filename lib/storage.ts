import {
  AppSettings, ALL_PUZZLE_THEMES, BOARD_THEMES, DEFAULT_SETTINGS, DayStats,
  PUZZLE_RATING_MAX, PUZZLE_RATING_MIN, PuzzleResult, SavedGame,
} from './types';

const SETTINGS_KEY = 'chess_settings';
const STATS_KEY = 'chess_stats';
const DAY_STATS_KEY = 'chess_day_stats';
const GAME_KEY = 'chess_game';

function read<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) as T : null;
  } catch {
    return null;
  }
}

// Storage can be full or blocked (private browsing); losing a save must never
// break the game being played.
function write(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* */ }
}

// Today's date in the user's own time zone (toISOString would be UTC, which
// rolls "today" over in the middle of the evening in the Americas).
export function localDay(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const clamp = (n: unknown, lo: number, hi: number, fallback: number) =>
  typeof n === 'number' && Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback;

export function loadSettings(): AppSettings {
  const s = { ...DEFAULT_SETTINGS, ...read<Partial<AppSettings>>(SETTINGS_KEY) };
  // Older versions saved ratings and puzzle types that match no puzzles.
  return {
    ...s,
    boardTheme: s.boardTheme in BOARD_THEMES ? s.boardTheme : DEFAULT_SETTINGS.boardTheme,
    puzzleThemes: Array.isArray(s.puzzleThemes) ? s.puzzleThemes.filter(t => ALL_PUZZLE_THEMES.includes(t)) : [],
    minRating: clamp(s.minRating, PUZZLE_RATING_MIN, PUZZLE_RATING_MAX - 100, DEFAULT_SETTINGS.minRating),
    maxRating: clamp(s.maxRating, PUZZLE_RATING_MIN + 100, PUZZLE_RATING_MAX, DEFAULT_SETTINGS.maxRating),
    engineSkill: clamp(s.engineSkill, 0, 20, DEFAULT_SETTINGS.engineSkill),
  };
}

export function saveSettings(settings: AppSettings): void {
  write(SETTINGS_KEY, settings);
}

export function loadAllStats(): PuzzleResult[] {
  const all = read<PuzzleResult[]>(STATS_KEY);
  return Array.isArray(all) ? all : [];
}

export function saveResult(result: PuzzleResult): void {
  const all = loadAllStats();
  const exists = all.find(r => r.puzzleId === result.puzzleId);
  if (!exists) all.push(result);
  write(STATS_KEY, all);
}

export function loadDayStats(): DayStats {
  const date = localDay();
  const stats = read<DayStats>(DAY_STATS_KEY);
  return stats?.date === date ? stats : { date, correct: 0, incorrect: 0, played: 0 };
}

export function saveDayStats(stats: DayStats): void {
  write(DAY_STATS_KEY, stats);
}

// The game against the computer, so a refresh (or a phone discarding the
// page in the background) doesn't lose it.
export function loadGame(): SavedGame | null {
  const g = read<SavedGame>(GAME_KEY);
  return g && typeof g.startFen === 'string' && Array.isArray(g.moves) && (g.playerColor === 'w' || g.playerColor === 'b') ? g : null;
}

export function saveGame(game: SavedGame | null): void {
  if (game) { write(GAME_KEY, game); return; }
  if (typeof window === 'undefined') return;
  try { localStorage.removeItem(GAME_KEY); } catch { /* */ }
}
