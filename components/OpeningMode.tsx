'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Chess, Square } from 'chess.js';
import ChessBoard from './ChessBoard';
import { AppSettings } from '@/lib/types';
import { courseForOpening } from '@/lib/openingCourses';
import { loadOpeningProgress } from '@/lib/storage';
import OpeningTrainer, { TrainerView } from './OpeningTrainer';
import { useEngineAnalysis, evalBar } from '@/hooks/useEngineAnalysis';
import { BoardLayout, Panel, BestMoveToggle, EvalBar, MoveList, Segmented, useArrowKeys, useEscape } from './ui';
import { FlipIcon, ResetIcon, ChevronLeftIcon, ChevronRightIcon, ChevronsLeftIcon, ChevronsRightIcon, PlayIcon, BookIcon, CapIcon, CompassIcon } from './Icons';

interface OpeningInfo {
  eco: string;
  name: string;
}

interface MoveEntry {
  uci: string;
  san: string;
  continuationName: string | null;
}

interface OpeningDB {
  positions: Record<string, OpeningInfo>;
  moves: Record<string, MoveEntry[]>;
}

interface Props {
  settings: AppSettings;
  active?: boolean;
  onSettingsChange: (s: AppSettings) => void;
  onPlayFromHere?: (fen: string, color: 'w' | 'b') => void;
}

type Section = 'learn' | 'explore';

// The Openings tab: the trainer (courses on the ideas behind each opening)
// and the explorer (free browsing of the opening book). Both stay mounted so
// switching keeps a lesson or an explored line where it was.
export default function OpeningMode({ settings, active = true, onSettingsChange, onPlayFromHere }: Props) {
  const [section, setSection] = useState<Section>('learn');
  const [view, setView] = useState<TrainerView>({ kind: 'catalog' });
  const [progress, setProgress] = useState(loadOpeningProgress);

  // Every lesson start gets a fresh run number, so "Practise again" or a
  // second visit to the same line starts it from scratch.
  const runs = useRef(0);
  const showView = (v: TrainerView) => {
    setView(v.kind === 'lesson' ? { ...v, run: ++runs.current } : v);
    window.scrollTo(0, 0);
  };

  const switcher = (
    <div className="max-w-[280px]">
      <Segmented<Section>
        options={[
          { value: 'learn', label: <><CapIcon size={16}/> Learn</> },
          { value: 'explore', label: <><CompassIcon size={16}/> Explore</> },
        ]}
        value={section}
        onChange={setSection}
      />
    </div>
  );

  return (
    <>
      <div hidden={section !== 'learn'}>
        {view.kind === 'lesson' ? (
          <OpeningTrainer view={view} onView={showView} progress={progress} onProgress={setProgress} settings={settings} onPlayFromHere={onPlayFromHere}/>
        ) : (
          <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6 pt-3 pb-8 lg:py-6 flex flex-col gap-4 lg:gap-6">
            {switcher}
            <OpeningTrainer view={view} onView={showView} progress={progress} onProgress={setProgress} settings={settings} onPlayFromHere={onPlayFromHere}/>
          </div>
        )}
      </div>
      <div hidden={section !== 'explore'}>
        <div className="mx-auto w-full max-w-[1240px] px-3 sm:px-6 pt-3 lg:pt-6">{switcher}</div>
        <OpeningExplorer
          settings={settings}
          active={active && section === 'explore'}
          onSettingsChange={onSettingsChange}
          onPlayFromHere={onPlayFromHere}
          onLearn={courseId => { setSection('learn'); showView({ kind: 'course', courseId }); }}
        />
      </div>
    </>
  );
}

function normalEpd(fen: string) {
  return fen.split(' ').slice(0, 4).join(' ');
}

// Replay a list of SAN moves and return the resulting position + last move.
function positionAt(sans: string[], ply: number): { chess: Chess; lastMove: { from: Square; to: Square } | null } {
  const chess = new Chess();
  let lastMove: { from: Square; to: Square } | null = null;
  for (let i = 0; i < ply && i < sans.length; i++) {
    const r = chess.move(sans[i]);
    if (!r) break;
    lastMove = { from: r.from as Square, to: r.to as Square };
  }
  return { chess, lastMove };
}

function OpeningExplorer({ settings, active = true, onSettingsChange, onPlayFromHere, onLearn }: Props & { onLearn: (courseId: string) => void }) {
  const [db, setDb] = useState<OpeningDB | null>(null);
  const [dbError, setDbError] = useState(false);
  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [currentPly, setCurrentPly] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showNameModal, setShowNameModal] = useState(false);

  // EPD → first move sequence that reached it (for transposition detection).
  // Recorded when a move is played, so navigating back and forth along the
  // current line never changes it.
  const [firstPaths, setFirstPaths] = useState<Map<string, string>>(
    () => new Map([[normalEpd(new Chess().fen()), '']])
  );

  useEffect(() => {
    fetch('/openings.json')
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(setDb)
      .catch(() => setDbError(true));
  }, []);

  // Derive the board position from the move list + current ply pointer.
  const { chess, lastMove } = useMemo(
    () => positionAt(moveHistory, currentPly),
    [moveHistory, currentPly]
  );

  const epd = normalEpd(chess.fen());
  const fen = chess.fen();

  // Stockfish evaluation of the displayed position, from White's perspective.
  const { isReady, failed, isAnalyzing, evalScore, arrows } = useEngineAnalysis(fen);

  const seq = moveHistory.slice(0, currentPly).join(' ');
  const firstPath = firstPaths.get(epd);
  const transposition = firstPath !== undefined && firstPath !== seq
    ? `Also reachable via: ${firstPath || 'starting position'}`
    : null;

  // Play a move from the current position. If we're not at the end of the
  // line, this starts a new branch (truncates the future moves).
  const playSan = useCallback((san: string, resultFen: string) => {
    const path = [...moveHistory.slice(0, currentPly), san];
    const key = normalEpd(resultFen);
    setFirstPaths(prev => prev.has(key) ? prev : new Map(prev).set(key, path.join(' ')));
    setMoveHistory(path);
    setCurrentPly(currentPly + 1);
  }, [moveHistory, currentPly]);

  const handleMove = useCallback((from: Square, to: Square, promotion?: string): boolean => {
    const c = new Chess(chess.fen());
    let result;
    try { result = c.move({ from, to, promotion }); } catch { return false; }
    playSan(result.san, c.fen());
    return true;
  }, [chess, playSan]);

  const handleContinuation = (move: MoveEntry) => {
    const c = new Chess(chess.fen());
    const result = c.move({
      from: move.uci.slice(0, 2) as Square,
      to: move.uci.slice(2, 4) as Square,
      promotion: move.uci[4] as string | undefined,
    });
    if (!result) return;
    playSan(result.san, c.fen());
  };

  const handleBack = () => setCurrentPly(p => Math.max(0, p - 1));
  const handleForward = () => setCurrentPly(p => Math.min(moveHistory.length, p + 1));

  const handleReset = () => {
    setMoveHistory([]);
    setCurrentPly(0);
    setFirstPaths(new Map([[normalEpd(new Chess().fen()), '']]));
  };

  // Past the end of the book, keep naming the opening the line came from.
  const { opening, bookPly } = useMemo(() => {
    const c = new Chess();
    let found: { opening: OpeningInfo | null; bookPly: number } = { opening: null, bookPly: 0 };
    for (let i = 0; db && i < currentPly; i++) {
      c.move(moveHistory[i]);
      const o = db.positions[normalEpd(c.fen())];
      if (o) found = { opening: o, bookPly: i + 1 };
    }
    return found;
  }, [db, moveHistory, currentPly]);
  const inBook = bookPly === currentPly;
  const topMoves: MoveEntry[] = db?.moves[epd]?.slice(0, 5) ?? [];
  const loading = db === null && !dbError;

  const { label: evalLabel } = evalBar(evalScore);

  useArrowKeys(active, {
    left: handleBack,
    right: handleForward,
    up: () => setCurrentPly(0),
    down: () => setCurrentPly(moveHistory.length),
  });

  useEscape(showNameModal, () => setShowNameModal(false));

  const boardCol = (
    <div className="flex gap-2 sm:gap-3 items-stretch">
      <EvalBar evalScore={evalScore} flipped={flipped} ready={isReady}/>
      <div className="flex-1 min-w-0">
        <ChessBoard
          chess={chess}
          flipped={flipped}
          theme={settings.boardTheme}
          onMove={handleMove}
          lastMove={lastMove}
          arrows={settings.showBestMove ? arrows : []}
        />
      </div>
    </div>
  );

  const navBtn = (onClick: () => void, disabled: boolean, label: string, icon: React.ReactNode) => (
    <button onClick={onClick} disabled={disabled} aria-label={label} title={label} className="btn btn-secondary flex-1 px-0">
      {icon}
    </button>
  );

  const panel = (
    <>
      {/* Right under the board, so stepping through a line never moves the buttons */}
      <div className="flex gap-2">
        {navBtn(() => setCurrentPly(0), currentPly === 0, 'Start', <ChevronsLeftIcon size={18}/>)}
        {navBtn(handleBack, currentPly === 0, 'Back', <ChevronLeftIcon size={18}/>)}
        {navBtn(handleForward, currentPly >= moveHistory.length, 'Forward', <ChevronRightIcon size={18}/>)}
        {navBtn(() => setCurrentPly(moveHistory.length), currentPly >= moveHistory.length, 'End', <ChevronsRightIcon size={18}/>)}
        <button onClick={() => setFlipped(f => !f)} aria-label="Flip board" title="Flip board" className="btn btn-ghost btn-icon h-11 w-11">
          <FlipIcon size={18}/>
        </button>
      </div>

      {/* Opening name */}
      <section className="card p-4">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-xl bg-info-soft text-info flex items-center justify-center shrink-0"><BookIcon/></span>
          <div className="min-w-0 flex-1">
            {loading ? (
              <div className="text-sm text-muted pt-2.5">Loading opening database…</div>
            ) : dbError ? (
              <div className="text-sm text-danger pt-2.5">Couldn&apos;t load the opening database.</div>
            ) : opening ? (
              <button onClick={() => setShowNameModal(true)} className="text-left w-full" title="Tap for full name">
                <span className="text-[11px] font-mono font-semibold bg-surface-2 text-muted px-1.5 py-0.5 rounded">{opening.eco}</span>
                <span className="block font-bold text-fg leading-snug mt-1 line-clamp-2">{opening.name}</span>
                {!inBook && <span className="block text-sm text-muted mt-0.5">Out of book since move {Math.floor(bookPly / 2) + 1}</span>}
              </button>
            ) : (
              <div className="pt-0.5">
                <div className="font-bold text-fg">{currentPly === 0 ? 'Starting position' : 'Out of book'}</div>
                <div className="text-sm text-muted">{currentPly === 0 ? 'Make a move or pick one below.' : 'This position isn’t in the opening database.'}</div>
              </div>
            )}
          </div>
          <div className="text-right shrink-0">
            <div className="text-sm font-bold tabular-nums text-fg">{failed ? '–' : isReady ? evalLabel : '…'}</div>
            <div className="text-[11px] text-subtle">{isAnalyzing ? 'thinking' : 'eval'}</div>
          </div>
        </div>
        {opening && courseForOpening(opening.name) && (
          <button
            onClick={() => onLearn(courseForOpening(opening.name)!.id)}
            className="mt-3 w-full flex items-center gap-2 text-sm font-semibold text-accent-soft-fg bg-accent-soft rounded-lg px-3 py-2 hover:brightness-95 transition"
          >
            <CapIcon size={16}/> Learn the ideas behind the {courseForOpening(opening.name)!.name}
            <ChevronRightIcon size={16} className="ml-auto"/>
          </button>
        )}
        {transposition && (
          <div className="mt-3 text-xs text-accent-soft-fg bg-accent-soft rounded-lg px-2.5 py-1.5">
            ↔ Transposition. {transposition}
          </div>
        )}
      </section>

      {/* Popular continuations */}
      <Panel
        title="Popular moves"
        action={<BestMoveToggle settings={settings} onChange={onSettingsChange}/>}
      >
        {topMoves.length === 0 ? (
          <div className="px-4 pb-4 text-sm text-subtle">
            {loading ? 'Loading…' : dbError ? 'Unavailable' : 'No more book moves from here.'}
          </div>
        ) : (
          <div className="px-2 pb-2 flex flex-col">
            {topMoves.map((move, i) => (
              <button
                key={move.uci}
                onClick={() => handleContinuation(move)}
                className="w-full px-2 py-2.5 rounded-lg flex items-center gap-3 hover:bg-surface-2 active:bg-surface-3 transition-colors text-left group"
              >
                <span className={`min-w-12 h-8 px-2 rounded-lg flex items-center justify-center text-sm font-bold ${i === 0 ? 'bg-accent text-accent-fg' : 'bg-surface-2 text-fg'}`}>
                  {move.san}
                </span>
                <span className="text-sm text-muted truncate flex-1">{move.continuationName ?? 'Main line'}</span>
                <span className="text-subtle group-hover:text-fg transition-colors"><ChevronRightIcon size={16}/></span>
              </button>
            ))}
          </div>
        )}
      </Panel>

      <Panel
        title="Your line"
        action={moveHistory.length > 0 && (
          <button onClick={handleReset} className="btn btn-ghost h-8 min-h-0 px-2 -mr-2 text-xs"><ResetIcon size={14}/> Reset</button>
        )}
      >
        <MoveList sans={moveHistory} ply={currentPly} onSelect={setCurrentPly} empty="Your moves will appear here."/>
      </Panel>

      {onPlayFromHere && currentPly > 0 && !chess.isGameOver() && (
        <button onClick={() => onPlayFromHere(fen, chess.turn())} className="btn btn-secondary h-11">
          <PlayIcon size={16}/> Play this position vs computer
        </button>
      )}

      {/* Full opening name popup */}
      {showNameModal && opening && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-6"
          onClick={() => setShowNameModal(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Opening name"
        >
          <div className="card animate-pop p-5 max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[11px] font-mono font-semibold bg-surface-2 text-muted px-1.5 py-0.5 rounded">{opening.eco}</span>
              <span className="eyebrow">Opening</span>
            </div>
            <div className="text-lg font-bold text-fg leading-snug">{opening.name}</div>
            <button onClick={() => setShowNameModal(false)} className="btn btn-primary w-full mt-5">Close</button>
          </div>
        </div>
      )}
    </>
  );

  return <BoardLayout board={boardCol} panel={panel}/>;
}
