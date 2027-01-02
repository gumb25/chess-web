export type PieceColor = 'w' | 'b';
export type PieceType = 'k' | 'q' | 'r' | 'b' | 'n' | 'p';

export interface Puzzle {
  id: string;
  fen: string;
  moves: string[];
  rating: number;
  themes: string[];
}

export type BoardTheme = 'classic' | 'professional' | 'minimal';

export type Tab = 'home' | 'puzzle' | 'play' | 'analyze' | 'openings' | 'progress' | 'settings';

export type Appearance = 'system' | 'light' | 'dark';

export interface PuzzleResult {
  puzzleId: string;
  solved: boolean;
  usedHint: boolean;
}

export interface DayStats {
  date: string;
  correct: number;
  incorrect: number;
  played: number;
}

export interface AppSettings {
  boardTheme: BoardTheme;
  puzzleThemes: string[];
  minRating: number;
  maxRating: number;
  engineSkill: number;
  appearance: Appearance;
  /** Draw the engine's best move on the Analysis and Openings boards. */
  showBestMove: boolean;
}

/** An unfinished game against the computer. Moves are UCI. */
export interface SavedGame {
  startFen: string;
  moves: string[];
  playerColor: PieceColor;
}

// The range actually covered by public/puzzles.json.
export const PUZZLE_RATING_MIN = 800;
export const PUZZLE_RATING_MAX = 2500;

export const DEFAULT_SETTINGS: AppSettings = {
  boardTheme: 'classic',
  puzzleThemes: [],
  minRating: PUZZLE_RATING_MIN,
  maxRating: PUZZLE_RATING_MAX,
  engineSkill: 10,
  appearance: 'system',
  showBestMove: true,
};

export const BOARD_THEMES: Record<BoardTheme, { light: string; dark: string; label: string }> = {
  classic:      { light: '#ecd8b6', dark: '#b3865f', label: 'Walnut' },
  professional: { light: '#dfe4e8', dark: '#8a9fb0', label: 'Slate' },
  minimal:      { light: '#ebecd0', dark: '#739552', label: 'Tournament' },
};

// Readable labels for Lichess puzzle theme ids ("backRankMate" → "Back rank mate").
export function themeLabel(id: string): string {
  const special: Record<string, string> = {
    mateIn1: 'Mate in 1', mateIn2: 'Mate in 2', mateIn3: 'Mate in 3', mateIn4: 'Mate in 4', mateIn5: 'Mate in 5',
    attackingF2F7: 'Attacking f2/f7', superGM: 'Super GM', xRayAttack: 'X-ray attack', enPassant: 'En passant',
    pillsburysMate: 'Pillsbury’s mate', morphysMate: 'Morphy’s mate', masterVsMaster: 'Master vs master', master: 'Master games',
  };
  if (special[id]) return special[id];
  const words = id.replace(/([A-Z])/g, ' $1').toLowerCase().trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export const SKILL_PRESETS = [
  { value: 1, max: 3, label: 'Beginner' },
  { value: 5, max: 7, label: 'Casual' },
  { value: 10, max: 12, label: 'Club' },
  { value: 15, max: 17, label: 'Advanced' },
  { value: 20, max: 20, label: 'Master' },
];

// The preset a 0-20 engine skill level belongs to.
export function skillPreset(skill: number) {
  return SKILL_PRESETS.find(p => skill <= p.max) ?? SKILL_PRESETS[SKILL_PRESETS.length - 1];
}

export function skillLabel(skill: number): string {
  return skillPreset(skill).label;
}

// Every type here occurs in public/puzzles.json.
export const PUZZLE_THEME_GROUPS: { label: string; themes: string[] }[] = [
  { label: 'Tactics', themes: [
    'fork', 'pin', 'skewer', 'discoveredAttack', 'discoveredCheck', 'doubleCheck', 'hangingPiece', 'trappedPiece',
    'sacrifice', 'deflection', 'attraction', 'capturingDefender', 'clearance', 'interference', 'intermezzo',
    'xRayAttack', 'quietMove', 'defensiveMove', 'zugzwang',
  ] },
  { label: 'Checkmate', themes: ['mate', 'mateIn1', 'mateIn2', 'mateIn3', 'mateIn4', 'mateIn5'] },
  { label: 'Mating patterns', themes: [
    'backRankMate', 'smotheredMate', 'operaMate', 'pillsburysMate', 'cornerMate', 'hookMate', 'arabianMate', 'triangleMate',
    'anastasiaMate', 'blindSwineMate', 'killBoxMate', 'morphysMate', 'dovetailMate', 'bodenMate', 'doubleBishopMate',
    'balestraMate', 'vukovicMate',
  ] },
  { label: 'Attack and pawns', themes: [
    'kingsideAttack', 'queensideAttack', 'exposedKing', 'attackingF2F7', 'advancedPawn', 'promotion', 'enPassant', 'castling',
  ] },
  { label: 'Game phase', themes: [
    'opening', 'middlegame', 'endgame', 'pawnEndgame', 'rookEndgame', 'bishopEndgame', 'knightEndgame', 'queenEndgame', 'queenRookEndgame',
  ] },
  { label: 'Goal and length', themes: [
    'crushing', 'advantage', 'equality', 'oneMove', 'short', 'long', 'veryLong', 'master', 'masterVsMaster', 'superGM',
  ] },
];

export const ALL_PUZZLE_THEMES = PUZZLE_THEME_GROUPS.flatMap(g => g.themes);
