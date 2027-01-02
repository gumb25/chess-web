'use client';

import React, { useMemo } from 'react';
import { Chess } from 'chess.js';
import ChessBoard from './ChessBoard';
import { AppSettings } from '@/lib/types';
import { COURSES, Course, Line, courseById } from '@/lib/openingCourses';
import { LineProgress, MASTERED_BOX, isLineDue } from '@/lib/storage';
import OpeningLesson, { LessonMode } from './OpeningLesson';
import { ArrowRightIcon, BulbIcon, CapIcon, CheckIcon, ChevronLeftIcon, TargetIcon, XIcon } from './Icons';

export type TrainerView =
  | { kind: 'catalog' }
  | { kind: 'course'; courseId: string }
  | { kind: 'lesson'; courseId: string; lineId: string; mode: LessonMode; run: number };

interface Props {
  view: TrainerView;
  onView: (v: TrainerView) => void;
  progress: Record<string, LineProgress>;
  onProgress: (p: Record<string, LineProgress>) => void;
  settings: AppSettings;
  onPlayFromHere?: (fen: string, color: 'w' | 'b') => void;
}

const keyOf = (c: Course, l: Line) => `${c.id}/${l.id}`;

type Status = 'new' | 'studied' | 'learning' | 'mastered';
function lineStatus(p: LineProgress | undefined): Status {
  if (!p?.studied) return 'new';
  if (p.practiced === 0) return 'studied';
  return p.box >= MASTERED_BOX ? 'mastered' : 'learning';
}

const STATUS_LABEL: Record<Status, string> = { new: 'New', studied: 'Studied', learning: 'Learning', mastered: 'Mastered' };
const STATUS_TONE: Record<Status, string> = {
  new: 'bg-surface-2 text-muted',
  studied: 'bg-info-soft text-info',
  learning: 'bg-accent-soft text-accent-soft-fg',
  mastered: 'bg-success-soft text-success',
};

// The position a few moves in, to show what the opening looks like.
function previewFen(course: Course) {
  const c = new Chess();
  for (const s of course.lines[0].steps.slice(0, 6)) c.move(s.san);
  return c.fen();
}

function courseStats(course: Course, progress: Record<string, LineProgress>) {
  let started = 0, mastered = 0, due = 0;
  for (const l of course.lines) {
    const p = progress[keyOf(course, l)];
    if (p?.studied) started++;
    if (p && p.box >= MASTERED_BOX) mastered++;
    if (isLineDue(p)) due++;
  }
  return { started, mastered, due, total: course.lines.length };
}

function MiniBoard({ fen, flipped, theme }: { fen: string; flipped: boolean; theme: AppSettings['boardTheme'] }) {
  const chess = useMemo(() => new Chess(fen), [fen]);
  return (
    <div className="pointer-events-none" aria-hidden="true">
      <ChessBoard chess={chess} flipped={flipped} theme={theme} disabled/>
    </div>
  );
}

export default function OpeningTrainer({ view, onView, progress, onProgress, settings, onPlayFromHere }: Props) {
  if (view.kind === 'lesson') {
    const course = courseById(view.courseId);
    const line = course?.lines.find(l => l.id === view.lineId);
    if (course && line) {
      return (
        <OpeningLesson
          key={`${course.id}/${line.id}/${view.mode}/${view.run}`}
          course={course}
          line={line}
          mode={view.mode}
          settings={settings}
          onExit={() => onView({ kind: 'course', courseId: course.id })}
          onProgress={onProgress}
          onStart={(mode, lineId) => onView({ kind: 'lesson', courseId: course.id, lineId: lineId ?? line.id, mode, run: view.run + 1 })}
          onPlayFromHere={onPlayFromHere}
        />
      );
    }
  }
  if (view.kind === 'course') {
    const course = courseById(view.courseId);
    if (course) return <CoursePage course={course} progress={progress} settings={settings} onView={onView}/>;
  }
  return <Catalog progress={progress} settings={settings} onView={onView}/>;
}

/* ── Catalog ────────────────────────────────────────────────────────────── */

function Catalog({ progress, settings, onView }: {
  progress: Record<string, LineProgress>;
  settings: AppSettings;
  onView: (v: TrainerView) => void;
}) {
  const due = COURSES.flatMap(c => c.lines.filter(l => isLineDue(progress[keyOf(c, l)])).map(l => ({ c, l })));
  const groups: { title: string; courses: Course[] }[] = [
    { title: 'Start here', courses: COURSES.filter(c => c.id === 'principles') },
    { title: 'Openings for White', courses: COURSES.filter(c => c.id !== 'principles' && c.side === 'w') },
    { title: 'Openings for Black', courses: COURSES.filter(c => c.id !== 'principles' && c.side === 'b') },
  ];

  return (
    <div className="flex flex-col gap-6 animate-fade-up">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-fg">Opening trainer</h1>
        <p className="text-muted mt-1 max-w-2xl">
          Learn why each move is played: the key ideas, the plans for both sides and the traps. Study a line with every move explained, then practise it from memory.
        </p>
      </div>

      {due.length > 0 && (
        <section className="card p-4 sm:p-5 flex items-center gap-4 flex-wrap bg-accent-soft border-transparent">
          <span className="w-11 h-11 rounded-xl bg-accent text-accent-fg flex items-center justify-center shrink-0"><TargetIcon/></span>
          <div className="flex-1 min-w-[180px]">
            <div className="font-bold text-fg">{due.length} line{due.length === 1 ? '' : 's'} to practise</div>
            <div className="text-sm text-muted">Short reviews spaced over days make lines stick.</div>
          </div>
          <button
            onClick={() => onView({ kind: 'lesson', courseId: due[0].c.id, lineId: due[0].l.id, mode: 'practice', run: 0 })}
            className="btn btn-primary h-11 px-5"
          >
            Start review <ArrowRightIcon size={16}/>
          </button>
        </section>
      )}

      {groups.map(g => (
        <section key={g.title}>
          <h2 className="eyebrow mb-3">{g.title}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {g.courses.map(c => {
              const s = courseStats(c, progress);
              return (
                <button
                  key={c.id}
                  onClick={() => onView({ kind: 'course', courseId: c.id })}
                  className="card p-4 text-left flex gap-4 items-center hover:border-line-strong hover:shadow-[var(--shadow-md)] active:scale-[0.99] transition-all group"
                >
                  <div className="w-24 sm:w-28 shrink-0 rounded-md overflow-hidden">
                    <MiniBoard fen={previewFen(c)} flipped={c.side === 'b'} theme={settings.boardTheme}/>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="chip">{c.level}</span>
                      {s.due > 0 && <span className="chip bg-accent-soft text-accent-soft-fg">{s.due} due</span>}
                    </div>
                    <div className="font-bold text-fg mt-1.5 leading-snug">{c.name}</div>
                    <div className="text-sm text-muted mt-0.5 line-clamp-2">{c.tagline}</div>
                    <div className="flex items-center gap-2 mt-2.5">
                      <div className="relative flex-1 h-1.5 rounded-full bg-surface-2 overflow-hidden">
                        <div className="absolute inset-y-0 left-0 bg-success/35" style={{ width: `${(s.started / s.total) * 100}%` }}/>
                        <div className="absolute inset-y-0 left-0 bg-success" style={{ width: `${(s.mastered / s.total) * 100}%` }}/>
                      </div>
                      <span className="text-xs text-subtle tabular-nums shrink-0">
                        {s.started === 0 ? `${s.total} lines` : `${s.mastered}/${s.total} mastered`}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

/* ── Course page ────────────────────────────────────────────────────────── */

function CoursePage({ course, progress, settings, onView }: {
  course: Course;
  progress: Record<string, LineProgress>;
  settings: AppSettings;
  onView: (v: TrainerView) => void;
}) {
  const s = courseStats(course, progress);
  const you = course.side === 'w' ? 'White' : 'Black';
  const them = course.side === 'w' ? 'Black' : 'White';
  const start = (line: Line, mode: LessonMode) => onView({ kind: 'lesson', courseId: course.id, lineId: line.id, mode, run: 0 });
  const next = course.lines.find(l => !progress[keyOf(course, l)]?.studied);

  return (
    <div className="flex flex-col gap-5 animate-fade-up">
      <button onClick={() => onView({ kind: 'catalog' })} className="btn btn-ghost self-start -ml-3 h-9 min-h-0">
        <ChevronLeftIcon size={18}/> All openings
      </button>

      {/* Hero */}
      <section className="card p-5 sm:p-6 flex flex-col md:flex-row gap-6 md:items-center">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            {course.eco !== '—' && <span className="text-[11px] font-mono font-semibold bg-surface-2 text-muted px-1.5 py-0.5 rounded">{course.eco}</span>}
            <span className="chip">{course.id === 'principles' ? 'Both colors' : `You play ${you}`}</span>
            <span className="chip">{course.level}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-fg mt-2">{course.name}</h1>
          <p className="text-muted mt-2 leading-relaxed max-w-2xl">{course.overview}</p>
          <div className="flex flex-wrap items-center gap-3 mt-4">
            {next ? (
              <button onClick={() => start(next, 'learn')} className="btn btn-primary h-11 px-5">
                <CapIcon size={18}/> {s.started === 0 ? 'Start the first line' : `Learn: ${next.name.split(':')[0]}`}
              </button>
            ) : (
              <button onClick={() => start(course.lines[0], 'practice')} className="btn btn-primary h-11 px-5">
                <TargetIcon size={18}/> Practise the lines
              </button>
            )}
            <span className="text-sm text-subtle">{s.started}/{s.total} lines started · {s.mastered} mastered</span>
          </div>
        </div>
        <div className="w-full max-w-[240px] mx-auto md:mx-0 shrink-0">
          <MiniBoard fen={previewFen(course)} flipped={course.side === 'b'} theme={settings.boardTheme}/>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-5 items-start">
        <div className="flex flex-col gap-5 min-w-0">
          {/* Key ideas */}
          <section>
            <h2 className="eyebrow mb-3">Key ideas</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {course.ideas.map((idea, i) => (
                <div key={idea.title} className="card p-4">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-accent-soft text-accent-soft-fg text-sm font-bold flex items-center justify-center shrink-0 tabular-nums">{i + 1}</span>
                    <span className="font-bold text-fg leading-snug">{idea.title}</span>
                  </div>
                  <p className="text-sm text-muted mt-2 leading-relaxed">{idea.text}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Plans */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <PlanCard title={course.id === 'principles' ? 'Your plan' : `Plans for ${you} (you)`} items={course.plans.mine} tone="success"/>
            <PlanCard title={course.id === 'principles' ? 'When they break the rules' : `What ${them} wants`} items={course.plans.theirs} tone="info"/>
          </section>

          <section className="card p-4">
            <h2 className="eyebrow mb-2">Pawn structure</h2>
            <p className="text-sm text-fg leading-relaxed">{course.structure}</p>
          </section>

          <section>
            <h2 className="eyebrow mb-3">Watch out for</h2>
            <div className="flex flex-col gap-2">
              {course.pitfalls.map(p => (
                <div key={p.title} className="card p-4 flex gap-3">
                  <span className="w-7 h-7 rounded-lg bg-danger-soft text-danger flex items-center justify-center shrink-0"><XIcon size={14}/></span>
                  <div className="min-w-0">
                    <div className="font-bold text-fg leading-snug">{p.title}</div>
                    <p className="text-sm text-muted mt-1 leading-relaxed">{p.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Lines */}
        <section className="lg:sticky lg:top-6">
          <h2 className="eyebrow mb-3">Lines to learn</h2>
          <div className="flex flex-col gap-2">
            {course.lines.map((line, i) => {
              const p = progress[keyOf(course, line)];
              const status = lineStatus(p);
              const due = isLineDue(p);
              const quizzes = line.steps.filter(st => st.quiz).length;
              return (
                <div key={line.id} className="card p-4">
                  <div className="flex items-start gap-3">
                    <span className="w-7 h-7 rounded-full bg-surface-2 text-muted text-sm font-bold flex items-center justify-center shrink-0 tabular-nums">
                      {status === 'mastered' ? <CheckIcon size={14}/> : i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-fg leading-snug">{line.name}</div>
                      <p className="text-sm text-muted mt-1 leading-relaxed">{line.goal}</p>
                      <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                        <span className={`chip ${STATUS_TONE[status]}`}>{STATUS_LABEL[status]}</span>
                        {due && <span className="chip bg-accent-soft text-accent-soft-fg">Due</span>}
                        <span className="text-xs text-subtle">
                          {Math.ceil(line.steps.length / 2)} moves{quizzes > 0 && <> · <BulbIcon size={12} className="inline -mt-0.5"/> {quizzes} idea question{quizzes === 1 ? '' : 's'}</>}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => start(line, 'learn')} className={`btn flex-1 h-10 min-h-0 ${status === 'new' ? 'btn-primary' : 'btn-secondary'}`}>
                      <CapIcon size={16}/> Learn
                    </button>
                    <button onClick={() => start(line, 'practice')} className={`btn flex-1 h-10 min-h-0 ${status !== 'new' ? 'btn-primary' : 'btn-secondary'}`}>
                      <TargetIcon size={16}/> Practise
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

function PlanCard({ title, items, tone }: { title: string; items: string[]; tone: 'success' | 'info' }) {
  return (
    <div className="card p-4">
      <h2 className="eyebrow mb-2">{title}</h2>
      <ul className="flex flex-col gap-2">
        {items.map(t => (
          <li key={t} className="flex gap-2 text-sm text-fg leading-relaxed">
            <span className={`mt-[0.45rem] w-1.5 h-1.5 rounded-full shrink-0 ${tone === 'success' ? 'bg-success' : 'bg-info'}`}/>
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}
