'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Chess, Square } from 'chess.js';
import ChessBoard from './ChessBoard';
import ChessPiece from './ChessPiece';
import { AppSettings, SKILL_PRESETS, skillLabel, skillPreset } from '@/lib/types';
import { loadGame, saveGame } from '@/lib/storage';
import { useStockfish } from '@/hooks/useStockfish';
import { BoardLayout, Panel, PlayerBar, MoveList, Status } from './ui';
import { BulbIcon, UndoIcon, FlagIcon, FlipIcon, ShuffleIcon, MicroscopeIcon, PlayIcon, CheckIcon, XIcon } from './Icons';

interface Props {
  settings: AppSettings;
  initialFen?: string;
  initialColor?: 'w' | 'b';
  onSettingsChange: (s: AppSettings) => void;
  onAnalyze?: (fen: string, moves: string[], playerColor: 'w' | 'b') => void;
}

type GameState = 'setup' | 'playing' | 'over';
type ColorChoice = 'w' | 'b' | 'random';
type PlayedMove = { san: string; uci: string; from: Square; to: Square };
type Result = { title: string; outcome: 'win' | 'loss' | 'draw' };
type Game = { startFen: string; moves: PlayedMove[]; playerColor: 'w' | 'b' };

// Replays the whole game, so the position knows its history. A bare FEN
// doesn't, and repetitions would never be detected.
function replay(startFen: string, moves: PlayedMove[]): Chess {
  const c = new Chess(startFen);
  for (const m of moves) c.move(m.san);
  return c;
}

function play(c: Chess, from: string, to: string, promotion?: string): PlayedMove | null {
  try {
    const m = c.move({ from, to, promotion });
    return { san: m.san, uci: `${m.from}${m.to}${m.promotion ?? ''}`, from: m.from, to: m.to };
  } catch { return null; }
}

function resultOf(c: Chess, playerColor: 'w' | 'b'): Result | null {
  if (c.isCheckmate()) return c.turn() === playerColor
    ? { title: 'Stockfish wins by checkmate', outcome: 'loss' }
    : { title: 'You win by checkmate!', outcome: 'win' };
  if (c.isStalemate()) return { title: 'Draw by stalemate', outcome: 'draw' };
  if (c.isThreefoldRepetition()) return { title: 'Draw by repetition', outcome: 'draw' };
  if (c.isInsufficientMaterial()) return { title: 'Draw: insufficient material', outcome: 'draw' };
  if (c.isDrawByFiftyMoves()) return { title: 'Draw by the 50-move rule', outcome: 'draw' };
  return null;
}

// The unfinished game from the last visit, if there is one.
function restoreGame(): Game | null {
  const saved = loadGame();
  if (!saved) return null;
  try {
    const c = new Chess(saved.startFen);
    const moves: PlayedMove[] = [];
    for (const uci of saved.moves) {
      const m = play(c, uci.slice(0, 2), uci.slice(2, 4), uci[4]);
      if (!m) return null;
      moves.push(m);
    }
    return c.isGameOver() ? null : { startFen: saved.startFen, moves, playerColor: saved.playerColor };
  } catch { return null; }
}

function EngineAvatar() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <rect x="5" y="7" width="14" height="12" rx="3"/><path d="M12 3v4M9 12h.01M15 12h.01M9.5 15.5h5"/>
    </svg>
  );
}
function YouAvatar() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1-3.5 3.8-5.5 7-5.5s6 2 7 5.5"/>
    </svg>
  );
}

export default function PlayMode({ settings, initialFen, initialColor, onSettingsChange, onAnalyze }: Props) {
  const [initial] = useState<Game | null>(() => initialFen
    ? { startFen: initialFen, moves: [], playerColor: initialColor ?? 'w' }
    : restoreGame());
  const [gameState, setGameState] = useState<GameState>(initial ? 'playing' : 'setup');
  const [colorChoice, setColorChoice] = useState<ColorChoice>(initial?.playerColor ?? 'w');
  const [playerColor, setPlayerColor] = useState<'w' | 'b'>(initial?.playerColor ?? 'w');
  const [startFen, setStartFen] = useState<string>(() => initial?.startFen ?? new Chess().fen());
  const [moves, setMoves] = useState<PlayedMove[]>(initial?.moves ?? []);
  const [statusMsg, setStatusMsg] = useState<Result | null>(null);
  const [thinking, setThinking] = useState(false);
  const [hintLevel, setHintLevel] = useState(0);
  const [hintSquare, setHintSquare] = useState<Square | null>(null);
  const [hintDestSquare, setHintDestSquare] = useState<Square | null>(null);
  const [confirmResign, setConfirmResign] = useState(false);
  const [flipped, setFlipped] = useState(initial?.playerColor === 'b');
  const skill = settings.engineSkill;
  // Bumped whenever the position changes, so a late engine answer (a move or
  // a hint) for an old position is discarded.
  const requestRef = useRef(0);

  const { getBestMove, failed } = useStockfish();
  const previewBoard = useMemo(() => new Chess(), []);
  const chess = useMemo(() => replay(startFen, moves), [startFen, moves]);
  const lastMove = moves.length > 0 ? moves[moves.length - 1] : null;

  useEffect(() => {
    saveGame(gameState === 'playing' ? { startFen, moves: moves.map(m => m.uci), playerColor } : null);
  }, [gameState, startFen, moves, playerColor]);

  const finish = (result: Result) => {
    setStatusMsg(result);
    setGameState('over');
  };

  const engineMove = async (game: Game) => {
    const request = ++requestRef.current;
    setThinking(true);
    const { bestMove } = await getBestMove(game.startFen, { movetime: 1000, moves: game.moves.map(m => m.uci), skill });
    if (request !== requestRef.current) return;
    setThinking(false);
    if (!bestMove) return; // engine failure: shown in the status banner
    const c = replay(game.startFen, game.moves);
    const move = play(c, bestMove.slice(0, 2), bestMove.slice(2, 4), bestMove[4]);
    if (!move) return;
    setMoves([...game.moves, move]);
    const over = resultOf(c, game.playerColor);
    if (over) finish(over);
  };

  // Opened on a position where the computer is to move.
  useEffect(() => {
    if (!initial || replay(initial.startFen, initial.moves).turn() === initial.playerColor) return;
    const t = setTimeout(() => engineMove(initial), 0);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Disarm "Confirm" by itself; iOS buttons never get focus, so never blur.
  useEffect(() => {
    if (!confirmResign) return;
    const t = setTimeout(() => setConfirmResign(false), 4000);
    return () => clearTimeout(t);
  }, [confirmResign]);

  const resetHint = () => {
    setHintSquare(null);
    setHintDestSquare(null);
    setHintLevel(0);
  };

  const startGame = () => {
    const color: 'w' | 'b' = colorChoice === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : colorChoice;
    const game: Game = { startFen: new Chess().fen(), moves: [], playerColor: color };
    requestRef.current++;
    setPlayerColor(color);
    setFlipped(color === 'b');
    setStartFen(game.startFen);
    setMoves([]);
    setStatusMsg(null);
    setThinking(false);
    setConfirmResign(false);
    resetHint();
    setGameState('playing');
    if (color === 'b') engineMove(game);
  };

  const handleMove = (from: Square, to: Square, promotion?: string): boolean => {
    if (gameState !== 'playing' || chess.turn() !== playerColor || thinking) return false;
    const c = replay(startFen, moves);
    const move = play(c, from, to, promotion);
    if (!move) return false;

    const next = [...moves, move];
    requestRef.current++;
    setMoves(next);
    setConfirmResign(false);
    resetHint();

    const over = resultOf(c, playerColor);
    if (over) finish(over);
    else engineMove({ startFen, moves: next, playerColor });
    return true;
  };

  // Undo goes back to the player's previous turn, taking the computer's reply
  // with it. `undoTo` is -1 when they haven't moved yet.
  const playerParity = startFen.split(' ')[1] === playerColor ? 0 : 1;
  const undoTo = moves.length - ((moves.length - playerParity) % 2 === 0 ? 2 : 1);
  const canUndo = undoTo >= 0 && !thinking;

  const handleUndo = () => {
    if (!canUndo) return;
    requestRef.current++;
    setMoves(moves.slice(0, undoTo));
    resetHint();
  };

  const handleHint = async () => {
    const request = ++requestRef.current;
    // Always at full strength, whatever level the opponent plays at.
    const { bestMove } = await getBestMove(startFen, { movetime: 600, moves: moves.map(m => m.uci) });
    if (!bestMove || request !== requestRef.current) return;
    setHintSquare(bestMove.slice(0, 2) as Square);
    setHintDestSquare(hintLevel === 0 ? null : bestMove.slice(2, 4) as Square);
    setHintLevel(hintLevel === 0 ? 1 : 2);
  };

  const handleResign = () => {
    if (!confirmResign) { setConfirmResign(true); return; }
    requestRef.current++;
    setThinking(false);
    setConfirmResign(false);
    finish({ title: 'You resigned', outcome: 'loss' });
  };

  const changeSkill = (v: number) => onSettingsChange({ ...settings, engineSkill: v });

  const strengthControl = (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-surface-2">
        {SKILL_PRESETS.map(p => (
          <button
            key={p.value}
            onClick={() => changeSkill(p.value)}
            aria-pressed={skillPreset(skill).value === p.value}
            className={`py-2 rounded-lg text-xs font-semibold transition-all ${skillPreset(skill).value === p.value ? 'bg-surface text-fg shadow-[var(--shadow-sm)]' : 'text-muted hover:text-fg'}`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <input
          type="range" min={0} max={20} value={skill}
          onChange={e => changeSkill(+e.target.value)}
          className="range flex-1"
          aria-label="Engine skill level"
        />
        <span className="text-sm font-semibold text-fg tabular-nums w-14 text-right">Lvl {skill}</span>
      </div>
    </div>
  );

  // ── Setup ────────────────────────────────────────────────────────────────
  if (gameState === 'setup') {
    const colorOpt = (value: ColorChoice, label: string, piece: React.ReactNode) => (
      <button
        onClick={() => setColorChoice(value)}
        aria-pressed={colorChoice === value}
        className={`flex-1 flex flex-col items-center gap-1.5 py-3 rounded-xl border-2 transition-all ${
          colorChoice === value ? 'border-accent bg-accent-soft' : 'border-line hover:border-line-strong bg-surface'
        }`}
      >
        <span className="h-11 flex items-center justify-center text-fg">{piece}</span>
        <span className="text-sm font-semibold text-fg">{label}</span>
      </button>
    );
    const panel = (
      <div className="card p-5 sm:p-6 flex flex-col gap-6 animate-fade-up">
        <div>
          <h2 className="text-xl font-bold text-fg tracking-tight">New game vs Stockfish</h2>
          <p className="text-sm text-muted mt-1">Pick your side and how strong the computer should be.</p>
        </div>
        <div>
          <div className="eyebrow mb-2">Play as</div>
          <div className="flex gap-2">
            {colorOpt('w', 'White', <ChessPiece color="w" type="k" size={46}/>)}
            {colorOpt('random', 'Random', <ShuffleIcon size={26}/>)}
            {colorOpt('b', 'Black', <ChessPiece color="b" type="k" size={46}/>)}
          </div>
        </div>
        <div>
          <div className="flex items-baseline justify-between mb-2">
            <div className="eyebrow">Computer strength</div>
            <div className="text-sm font-semibold text-accent">{skillLabel(skill)}</div>
          </div>
          {strengthControl}
        </div>
        <button onClick={startGame} className="btn btn-primary h-12 text-base">
          <PlayIcon size={18}/> Start game
        </button>
      </div>
    );
    const board = (
      <div className="hidden lg:block opacity-90 pointer-events-none" aria-hidden="true">
        <ChessBoard chess={previewBoard} theme={settings.boardTheme} disabled flipped={colorChoice === 'b'}/>
      </div>
    );
    return <BoardLayout board={board} panel={panel} panelFirst/>;
  }

  // ── Game ─────────────────────────────────────────────────────────────────
  const isPlayerTurn = chess.turn() === playerColor;
  const engineColor: 'w' | 'b' = playerColor === 'w' ? 'b' : 'w';
  const startChess = new Chess(startFen);
  const topColor = flipped ? 'w' : 'b';
  const bar = (color: 'w' | 'b') => color === playerColor
    ? <PlayerBar key="you" name="You" color={color} chess={chess} active={gameState === 'playing' && isPlayerTurn} avatar={<YouAvatar/>}/>
    : <PlayerBar key="sf" name="Stockfish" detail={`${skillLabel(skill)} · Lvl ${skill}`} color={color} chess={chess} active={gameState === 'playing' && !isPlayerTurn} avatar={<EngineAvatar/>}/>;

  const boardCol = (
    <>
      {bar(topColor)}
      <ChessBoard
        chess={chess}
        flipped={flipped}
        theme={settings.boardTheme}
        onMove={handleMove}
        disabled={!isPlayerTurn || gameState === 'over' || thinking}
        hintSquare={hintSquare}
        hintDestSquare={hintDestSquare}
        lastMove={lastMove}
      />
      {bar(topColor === 'w' ? 'b' : 'w')}
    </>
  );

  let status: React.ReactNode;
  if (gameState === 'over' && statusMsg) {
    const tone = statusMsg.outcome === 'win' ? 'success' : statusMsg.outcome === 'loss' ? 'danger' : 'info';
    const icon = statusMsg.outcome === 'win' ? <CheckIcon/> : statusMsg.outcome === 'loss' ? <XIcon/> : <span className="font-bold">½</span>;
    status = <Status tone={tone} icon={icon} title={statusMsg.title}>{Math.ceil(moves.length / 2)} move{moves.length > 2 ? 's' : ''} played</Status>;
  } else if (failed && !isPlayerTurn && !thinking) {
    status = (
      <Status tone="danger" icon={<XIcon/>} title="Stockfish isn’t responding">
        Your game is saved. <button onClick={() => window.location.reload()} className="font-semibold text-fg underline">Reload to continue</button>
      </Status>
    );
  } else if (thinking || !isPlayerTurn) {
    status = (
      <Status tone="neutral" icon={<span className="w-5 h-5 rounded-full border-2 border-line-strong border-t-accent animate-spin"/>} title="Stockfish is thinking…">
        Playing {engineColor === 'w' ? 'White' : 'Black'}
      </Status>
    );
  } else {
    status = (
      <Status tone="accent" icon={<span className={`w-5 h-5 rounded-full border-2 ${playerColor === 'w' ? 'bg-white border-[#999]' : 'bg-[#222] border-[#222]'}`}/>} title={chess.isCheck() ? 'Check! Your move' : 'Your move'}>
        {hintLevel === 1 ? 'Hint: move the highlighted piece.' : hintLevel === 2 ? 'Hint: the green square is the target.' : `You’re playing ${playerColor === 'w' ? 'White' : 'Black'}.`}
      </Status>
    );
  }

  const panel = (
    <>
      {status}

      {gameState === 'playing' && (
        <div className="grid grid-cols-3 gap-2">
          <button onClick={handleHint} disabled={!isPlayerTurn || thinking || hintLevel >= 2} className="btn btn-soft h-12 flex-col gap-0.5 text-xs">
            <BulbIcon size={18}/> Hint
          </button>
          <button onClick={handleUndo} disabled={!canUndo} className="btn btn-secondary h-12 flex-col gap-0.5 text-xs">
            <UndoIcon size={18}/> Undo
          </button>
          <button
            onClick={handleResign}
            className={`btn h-12 flex-col gap-0.5 text-xs ${confirmResign ? 'bg-danger text-white' : 'btn-danger'}`}
          >
            <FlagIcon size={18}/> {confirmResign ? 'Confirm' : 'Resign'}
          </button>
        </div>
      )}

      {gameState === 'over' && (
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => setGameState('setup')} className="btn btn-primary h-12">
            <PlayIcon size={18}/> New game
          </button>
          <button
            onClick={() => onAnalyze?.(startFen, moves.map(m => m.uci), playerColor)}
            disabled={moves.length === 0}
            className="btn btn-secondary h-12"
          >
            <MicroscopeIcon size={18}/> Review
          </button>
        </div>
      )}

      <Panel
        title="Moves"
        action={
          <button onClick={() => setFlipped(f => !f)} className="btn btn-ghost btn-icon -mr-2 -my-1" aria-label="Flip board" title="Flip board">
            <FlipIcon size={18}/>
          </button>
        }
      >
        <MoveList
          sans={moves.map(m => m.san)}
          ply={moves.length}
          startMoveNumber={startChess.moveNumber()}
          blackFirst={startChess.turn() === 'b'}
          empty={isPlayerTurn ? 'Make your first move.' : 'Waiting for Stockfish…'}
        />
      </Panel>

      {gameState === 'playing' && (
        <Panel title="Computer strength">
          <div className="px-4 pb-4">{strengthControl}</div>
        </Panel>
      )}
    </>
  );

  return <BoardLayout board={boardCol} panel={panel}/>;
}
