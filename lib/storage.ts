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

/* ── Opening trainer progress ───────────────────────────────────────────── */

const OPENING_KEY = 'chess_opening_progress';

/** Progress on one trainer line, keyed "courseId/lineId". */
export interface LineProgress {
  /** Played through once with the moves shown. */
  studied: boolean;
  /** Practice runs finished, and how many had no mistakes. */
  practiced: number;
  perfect: number;
  /** Spaced-repetition box: 0 = still learning, 4+ = mastered. */
  box: number;
  /** Local day (YYYY-MM-DD) the line is next due for review. */
  due: string | null;
  /** Mistakes in the latest practice run. */
  lastMistakes: number | null;
}

// Days until the next review, by box.
const REVIEW_DAYS = [1, 1, 3, 7, 16, 35];
export const MASTERED_BOX = 4;

const EMPTY_PROGRESS: LineProgress = { studied: false, practiced: 0, perfect: 0, box: 0, due: null, lastMistakes: null };

export function loadOpeningProgress(): Record<string, LineProgress> {
  const all = read<Record<string, LineProgress>>(OPENING_KEY);
  return all && typeof all === 'object' && !Array.isArray(all) ? all : {};
}

function updateLine(key: string, fn: (p: LineProgress) => LineProgress): Record<string, LineProgress> {
  const all = loadOpeningProgress();
  all[key] = fn({ ...EMPTY_PROGRESS, ...all[key] });
  write(OPENING_KEY, all);
  return all;
}

function addDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return localDay(d);
}

export function markLineStudied(key: string) {
  return updateLine(key, p => ({ ...p, studied: true, due: p.due ?? localDay() }));
}

/** A finished practice run: no mistakes moves the line up a box, any mistake sends it back. */
export function recordLinePractice(key: string, mistakes: number) {
  return updateLine(key, p => {
    const box = mistakes === 0 ? Math.min(p.box + 1, REVIEW_DAYS.length - 1) : 0;
    return {
      ...p,
      studied: true,
      practiced: p.practiced + 1,
      perfect: p.perfect + (mistakes === 0 ? 1 : 0),
      box,
      due: addDays(mistakes === 0 ? REVIEW_DAYS[box] : 1),
      lastMistakes: mistakes,
    };
  });
}

export function isLineDue(p: LineProgress | undefined): boolean {
  return !!p?.studied && !!p.due && p.due <= localDay();
}
