'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, Square } from 'chess.js';
import ChessBoard, { Arrow } from './ChessBoard';
import { AppSettings } from '@/lib/types';
import { Course, Line, Quiz, lineSide } from '@/lib/openingCourses';
import { LineProgress, markLineStudied, recordLinePractice } from '@/lib/storage';
import { BoardLayout, MoveList } from './ui';
import {
  BulbIcon, CheckIcon, ChevronLeftIcon, FlipIcon, PlayIcon, RetryIcon, XIcon, ArrowRightIcon, CapIcon, TargetIcon,
} from './Icons';

export type LessonMode = 'learn' | 'practice';

interface Props {
  course: Course;
  line: Line;
  mode: LessonMode;
  settings: AppSettings;
  onExit: () => void;
  onProgress: (all: Record<string, LineProgress>) => void;
  onStart: (mode: LessonMode, lineId?: string) => void;
  onPlayFromHere?: (fen: string, color: 'w' | 'b') => void;
}

const IDEA_COLOR = '#e0a04a';
const MOVE_COLOR = '#2f8a4c';
const OPPONENT_DELAY = 650;

const toArrow = (uci: string, color: string, opacity = 0.8): Arrow => ({
  from: uci.slice(0, 2) as Square, to: uci.slice(2, 4) as Square, color, opacity,
});

/** "5." for White's move at ply 8, "5…" for Black's at ply 9. */
const moveNumber = (ply: number) => `${Math.floor(ply / 2) + 1}${ply % 2 === 0 ? '.' : '…'}`;

export default function OpeningLesson({ course, line, mode, settings, onExit, onProgress, onStart, onPlayFromHere }: Props) {
  const side = lineSide(course, line);
  const steps = line.steps;
  const nextLine = course.lines[course.lines.findIndex(l => l.id === line.id) + 1];

  const [ply, setPly] = useState(0);
  const [flipped, setFlipped] = useState(side === 'b');
  // Quiz answers by ply: the option picked first, and whether the learner moved on.
  const [picks, setPicks] = useState<Record<number, number>>({});
  const [quizDone, setQuizDone] = useState<Set<number>>(() => new Set());
  // Wrong tries and hints at the current ply (practice).
  const [tries, setTries] = useState({ ply: -1, wrong: 0, hint: 0 });
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorSquare, setErrorSquare] = useState<Square | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const finished = useRef(false);

  // Each played step, as chess.js moves, so the board and move list follow the line.
  const played = useMemo(() => {
    const c = new Chess();
    return steps.map(s => c.move(s.san));
  }, [steps]);

  const chess = useMemo(() => {
    const c = new Chess();
    for (let i = 0; i < ply; i++) c.move(steps[i].san);
    return c;
  }, [steps, ply]);

  const done = ply >= steps.length;
  const step = done ? null : steps[ply];
  const mover = ply % 2 === 0 ? 'w' : 'b';
  const myTurn = !done && mover === side;
  const quiz: Quiz | null = myTurn && step?.quiz && !quizDone.has(ply) ? step.quiz : null;
  const awaitingMove = myTurn && !quiz;
  const expected = done ? null : played[ply];
  const cur = tries.ply === ply ? tries : { ply, wrong: 0, hint: 0 };
  const lastStep = ply > 0 ? steps[ply - 1] : null;
  const lastMove = ply > 0 ? { from: played[ply - 1].from as Square, to: played[ply - 1].to as Square } : null;

  const finish = useCallback((totalMistakes: number) => {
    if (finished.current) return;
    finished.current = true;
    const key = `${course.id}/${line.id}`;
    onProgress(mode === 'practice' ? recordLinePractice(key, totalMistakes) : markLineStudied(key));
  }, [course.id, line.id, mode, onProgress]);

  const advance = useCallback((next: number, totalMistakes: number) => {
    setPly(next);
    setFeedback(null);
    if (next >= steps.length) finish(totalMistakes);
  }, [steps.length, finish]);

  // The opponent's replies play themselves.
  useEffect(() => {
    if (done || myTurn) return;
    const t = setTimeout(() => advance(ply + 1, mistakes), OPPONENT_DELAY);
    return () => clearTimeout(t);
  }, [done, myTurn, ply, mistakes, advance]);

  useEffect(() => {
    if (!errorSquare) return;
    const t = setTimeout(() => setErrorSquare(null), 600);
    return () => clearTimeout(t);
  }, [errorSquare]);

  const handleMove = (from: Square, to: Square, promotion?: string): boolean => {
    if (!awaitingMove || !expected) return false;
    if (from === expected.from && to === expected.to && (promotion ?? undefined) === (expected.promotion ?? undefined)) {
      advance(ply + 1, mistakes);
      return true;
    }
    const c = new Chess(chess.fen());
    let san: string;
    try { san = c.move({ from, to, promotion }).san; } catch { return false; }
    setErrorSquare(to);
    if (mode === 'learn') {
      setFeedback(`${san} isn’t the move in this line. Follow the green arrow.`);
      return false;
    }
    const wrong = cur.wrong + 1;
    setTries({ ...cur, wrong });
    if (cur.wrong === 0 && cur.hint === 0) setMistakes(m => m + 1);
    setFeedback(wrong >= 2
      ? `${san} isn’t the move. The arrow shows the line move.`
      : `${san} isn’t the move in this line. Think about the plan and try again.`);
    return false;
  };

  const takeHint = () => {
    if (cur.wrong === 0 && cur.hint === 0) setMistakes(m => m + 1);
    setTries({ ...cur, hint: cur.hint + 1 });
  };

  const pickOption = (i: number) => {
    if (picks[ply] !== undefined || !quiz) return;
    setPicks(p => ({ ...p, [ply]: i }));
    if (!quiz.options[i].correct) setMistakes(m => m + 1);
  };

  const restart = () => {
    finished.current = false;
    setPly(0);
    setPicks({});
    setQuizDone(new Set());
    setTries({ ply: -1, wrong: 0, hint: 0 });
    setFeedback(null);
    setMistakes(0);
  };

  // Board arrows: the ideas behind the last move, plus the move to play when it's shown.
  const showMove = awaitingMove && expected && (mode === 'learn' || cur.wrong >= 2 || cur.hint >= 2);
  const arrows: Arrow[] = [
    ...(lastStep?.arrows ?? []).map(a => toArrow(a, IDEA_COLOR, 0.7)),
    ...(showMove && expected ? [toArrow(expected.from + expected.to, MOVE_COLOR, 0.85)] : []),
  ];
  const hintSquare = awaitingMove && mode === 'practice' && cur.hint >= 1 && expected ? expected.from as Square : null;

  const quizzes = steps.filter((s, i) => s.quiz && (i % 2 === 0 ? 'w' : 'b') === side).length;
  const quizRight = Object.entries(picks).filter(([p, i]) => steps[+p].quiz?.options[i].correct).length;
  const sideName = side === 'w' ? 'White' : 'Black';

  const board = (
    <ChessBoard
      chess={chess}
      flipped={flipped}
      theme={settings.boardTheme}
      onMove={handleMove}
      disabled={!awaitingMove}
      lastMove={lastMove}
      arrows={arrows}
      hintSquare={hintSquare}
      errorSquare={errorSquare}
    />
  );

  const progressPct = Math.round((Math.min(ply, steps.length) / steps.length) * 100);

  const panel = (
    <>
      {/* Header */}
      <section className="card p-4">
        <div className="flex items-start gap-3">
          <button onClick={onExit} className="btn btn-ghost btn-icon -ml-2 -mt-1 shrink-0" aria-label={`Back to ${course.name}`} title="Back to course">
            <ChevronLeftIcon size={20}/>
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className={`chip ${mode === 'learn' ? 'bg-info-soft text-info' : 'bg-accent-soft text-accent-soft-fg'}`}>
                {mode === 'learn' ? 'Learn' : 'Practice'}
              </span>
              <span className="text-xs text-subtle truncate">{course.name} · You play {sideName}</span>
            </div>
            <h2 className="font-bold text-fg leading-snug mt-1.5">{line.name}</h2>
          </div>
        </div>
        <div className="mt-3 h-1.5 rounded-full bg-surface-2 overflow-hidden" role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100} aria-label="Progress through the line">
          <div className="h-full bg-accent transition-[width] duration-300" style={{ width: `${progressPct}%` }}/>
        </div>
      </section>

      {/* What just happened */}
      {lastStep && !done && (
        <section className="card p-4 animate-fade-up" key={`last-${ply}`}>
          <div className="text-xs font-semibold text-subtle mb-1.5 tabular-nums">{moveNumber(ply - 1)} {lastStep.san}</div>
          <p className="text-sm text-fg leading-relaxed">{lastStep.note}</p>
        </section>
      )}

      {/* Coach: quiz, move prompt or summary */}
      {done ? (
        <Summary
          mode={mode}
          mistakes={mistakes}
          quizRight={quizRight}
          quizzes={quizzes}
          line={line}
          hasNext={!!nextLine}
          onPractice={() => onStart('practice')}
          onRestart={restart}
          onNext={() => nextLine && onStart(mode === 'practice' ? 'practice' : 'learn', nextLine.id)}
          onExit={onExit}
          onPlay={onPlayFromHere && !chess.isGameOver() ? () => onPlayFromHere(chess.fen(), side) : undefined}
        />
      ) : quiz ? (
        <QuizCard
          quiz={quiz}
          picked={picks[ply]}
          onPick={pickOption}
          onContinue={() => setQuizDone(s => new Set(s).add(ply))}
        />
      ) : awaitingMove && step ? (
        <section className="card p-4 animate-fade-up" key={`move-${ply}`}>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-success animate-pulse" aria-hidden="true"/>
            <span className="font-bold text-fg">Your move</span>
          </div>
          {mode === 'learn' ? (
            <>
              <p className="text-sm text-muted">
                Play <span className="font-bold text-fg">{moveNumber(ply)} {step.san}</span>
              </p>
              <p className="text-sm text-fg leading-relaxed mt-2"><span className="font-semibold">Why: </span>{step.note}</p>
            </>
          ) : (
            <p className="text-sm text-muted">Find {sideName}’s move {moveNumber(ply)} in this line.</p>
          )}
          {feedback && (
            <p className="mt-3 text-sm text-danger bg-danger-soft rounded-lg px-3 py-2" role="alert">{feedback}</p>
          )}
          {mode === 'practice' && (
            <button onClick={takeHint} disabled={cur.hint >= 2 || cur.wrong >= 2} className="btn btn-ghost h-9 min-h-0 px-2 -ml-2 mt-2 text-sm">
              <BulbIcon size={16}/> {cur.hint === 0 ? 'Hint: which piece?' : 'Show the move'}
            </button>
          )}
        </section>
      ) : (
        <section className="card p-4 text-sm text-muted flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-subtle animate-pulse" aria-hidden="true"/>
          {side === 'w' ? 'Black' : 'White'} is replying…
        </section>
      )}

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between px-4 pt-3.5 pb-2">
          <h3 className="eyebrow">Moves</h3>
          <div className="flex items-center gap-1 -mr-2">
            {mode === 'practice' && !done && (
              <span className="text-xs text-subtle mr-1 tabular-nums">{mistakes} mistake{mistakes === 1 ? '' : 's'}</span>
            )}
            <button onClick={restart} className="btn btn-ghost h-8 min-h-0 px-2 text-xs"><RetryIcon size={14}/> Restart</button>
            <button onClick={() => setFlipped(f => !f)} aria-label="Flip board" title="Flip board" className="btn btn-ghost btn-icon h-8 w-8 min-h-0">
              <FlipIcon size={16}/>
            </button>
          </div>
        </div>
        <MoveList sans={played.slice(0, ply).map(m => m.san)} ply={ply} empty={side === 'b' ? 'White moves first.' : 'Make the first move.'}/>
      </section>
    </>
  );

  return <BoardLayout board={board} panel={panel}/>;
}

function QuizCard({ quiz, picked, onPick, onContinue }: {
  quiz: Quiz;
  picked: number | undefined;
  onPick: (i: number) => void;
  onContinue: () => void;
}) {
  const answered = picked !== undefined;
  const right = answered && quiz.options[picked].correct;
  return (
    <section className="card p-4 animate-fade-up">
      <div className="flex items-center gap-2 mb-2">
        <span className="w-7 h-7 rounded-lg bg-accent-soft text-accent-soft-fg flex items-center justify-center"><BulbIcon size={16}/></span>
        <span className="eyebrow">Think first</span>
      </div>
      <p className="font-semibold text-fg leading-snug">{quiz.question}</p>
      <div className="flex flex-col gap-2 mt-3">
        {quiz.options.map((o, i) => {
          const isPick = picked === i;
          const reveal = answered && (isPick || o.correct);
          const tone = !answered ? 'border-line hover:bg-surface-2'
            : o.correct ? 'border-success bg-success-soft'
            : isPick ? 'border-danger bg-danger-soft'
            : 'border-line opacity-60';
          return (
            <button
              key={i}
              onClick={() => onPick(i)}
              disabled={answered}
              className={`text-left rounded-xl border px-3 py-2.5 text-sm transition-colors disabled:cursor-default ${tone}`}
            >
              <span className="flex items-start gap-2">
                {answered && o.correct && <span className="text-success mt-0.5 shrink-0"><CheckIcon size={16}/></span>}
                {answered && isPick && !o.correct && <span className="text-danger mt-0.5 shrink-0"><XIcon size={16}/></span>}
                <span className="font-semibold text-fg">{o.text}</span>
              </span>
              {reveal && <span className="block text-muted mt-1">{o.why}</span>}
            </button>
          );
        })}
      </div>
      {answered && (
        <button onClick={onContinue} className="btn btn-primary w-full mt-3 h-11">
          {right ? 'Nice. Now play it' : 'Got it. Continue'} <ArrowRightIcon size={16}/>
        </button>
      )}
    </section>
  );
}

function Summary({ mode, mistakes, quizRight, quizzes, line, hasNext, onPractice, onRestart, onNext, onExit, onPlay }: {
  mode: LessonMode;
  mistakes: number;
  quizRight: number;
  quizzes: number;
  line: Line;
  hasNext: boolean;
  onPractice: () => void;
  onRestart: () => void;
  onNext: () => void;
  onExit: () => void;
  onPlay?: () => void;
}) {
  const perfect = mistakes === 0;
  const title = mode === 'learn' ? 'Line studied' : perfect ? 'Perfect run!' : 'Line complete';
  const detail = mode === 'learn'
    ? 'Now practise it from memory to lock it in.'
    : perfect
      ? 'No mistakes. It’s scheduled for review later so it sticks.'
      : `${mistakes} mistake${mistakes === 1 ? '' : 's'}. It comes back tomorrow for another try.`;
  return (
    <section className="card p-4 animate-fade-up">
      <div className="flex items-center gap-3">
        <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${mode === 'learn' ? 'bg-info text-white' : perfect ? 'bg-success text-white' : 'bg-accent text-accent-fg'}`}>
          {mode === 'learn' ? <CapIcon/> : perfect ? <CheckIcon/> : <TargetIcon/>}
        </span>
        <div className="min-w-0">
          <div className="font-bold text-fg leading-tight">{title}</div>
          <div className="text-sm text-muted mt-0.5">{detail}</div>
        </div>
      </div>
      {quizzes > 0 && (
        <div className="text-sm text-muted mt-3">Idea questions right first time: <span className="font-semibold text-fg tabular-nums">{quizRight} of {quizzes}</span></div>
      )}
      <div className="mt-4">
        <div className="eyebrow mb-2">Remember</div>
        <ul className="flex flex-col gap-2">
          {line.takeaways.map(t => (
            <li key={t} className="flex gap-2 text-sm text-fg leading-relaxed">
              <span className="text-accent mt-0.5 shrink-0"><CheckIcon size={16}/></span>{t}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-2 mt-4">
        {mode === 'learn' ? (
          <button onClick={onPractice} className="btn btn-primary h-11"><TargetIcon size={16}/> Practise it now</button>
        ) : (
          <button onClick={onRestart} className="btn btn-primary h-11"><RetryIcon size={16}/> Practise again</button>
        )}
        <div className="flex gap-2">
          {hasNext && <button onClick={onNext} className="btn btn-secondary flex-1 h-11">Next line <ArrowRightIcon size={16}/></button>}
          <button onClick={onExit} className="btn btn-secondary flex-1 h-11">Back to course</button>
        </div>
        {onPlay && (
          <button onClick={onPlay} className="btn btn-ghost h-10"><PlayIcon size={16}/> Play on from here vs computer</button>
        )}
      </div>
    </section>
  );
}
