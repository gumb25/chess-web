// Replays every opening-course line: legal moves, valid arrows, one right
// answer per quiz. With --engine, Stockfish also checks each learner move for
// blunders. Run: node scripts/check-courses.mjs [--engine]
import { Chess } from 'chess.js';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import ts from 'typescript';

const src = readFileSync(new URL('../lib/openingCourses.ts', import.meta.url), 'utf8');
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } }).outputText;
const { COURSES } = await import('data:text/javascript,' + encodeURIComponent(js));

const SQ = /^[a-h][1-8][a-h][1-8]$/;
const strip = s => s.replace(/[+#]/g, '');
let errors = 0;
const fail = (where, msg) => { errors++; console.error(`✗ ${where}: ${msg}`); };
const ids = new Set();
const work = [];

for (const course of COURSES) {
  if (ids.has(course.id)) fail(course.id, 'duplicate course id');
  ids.add(course.id);
  const lineIds = new Set();
  for (const line of course.lines) {
    const where = `${course.id}/${line.id}`;
    if (lineIds.has(line.id)) fail(where, 'duplicate line id');
    lineIds.add(line.id);
    const side = line.side ?? course.side;
    const chess = new Chess();
    const learner = [];
    line.steps.forEach((step, i) => {
      const at = `${where} ply ${i + 1} (${step.san})`;
      const fen = chess.fen();
      let mv;
      try { mv = chess.move(step.san); } catch { fail(at, `illegal in ${fen}`); return; }
      if (strip(mv.san) !== strip(step.san)) fail(at, `SAN should be ${mv.san}`);
      else if (mv.san !== step.san) fail(at, `write it as ${mv.san}`);
      for (const a of step.arrows ?? []) if (!SQ.test(a)) fail(at, `bad arrow ${a}`);
      if (step.quiz) {
        const n = step.quiz.options.filter(o => o.correct).length;
        if (n !== 1) fail(at, `quiz has ${n} right answers`);
        if (mv.color !== side) fail(at, 'quiz on an opponent move');
      }
      if (mv.color === side) learner.push({ at, fen, uci: mv.from + mv.to + (mv.promotion ?? '') });
    });
    work.push({ where, learner, final: chess.fen() });
  }
}

if (process.argv.includes('--engine')) {
  const require = createRequire(import.meta.url);
  const enginePath = require.resolve('stockfish/bin/stockfish-18-lite-single.js');
  const sf = spawn(process.execPath, [enginePath]);
  let buf = '';
  let waiter = null;
  sf.stdout.on('data', d => {
    buf += d;
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const l = buf.slice(0, i); buf = buf.slice(i + 1);
      waiter?.(l);
    }
  });
  const send = c => sf.stdin.write(c + '\n');
  // Score in centipawns for the side to move, after searching `depth`.
  const evaluate = (fen, depth, moves = '') => new Promise(res => {
    let score = 0;
    waiter = l => {
      const m = l.match(/score (cp|mate) (-?\d+)/);
      if (m) score = m[1] === 'cp' ? +m[2] : (+m[2] > 0 ? 10000 : -10000);
      if (l.startsWith('bestmove')) { waiter = null; res({ score, best: l.split(' ')[1] }); }
    };
    send(`position fen ${fen}${moves ? ' moves ' + moves : ''}`);
    send(`go depth ${depth}`);
  });
  send('uci'); send('isready');
  const DEPTH = 16;
  for (const w of work) {
    for (const s of w.learner) {
      const before = await evaluate(s.fen, DEPTH);
      if (before.best === s.uci) continue;
      const after = await evaluate(s.fen, DEPTH, s.uci);
      const loss = before.score + after.score; // after is from the opponent's view
      if (loss > 120) fail(s.at, `engine: loses ${loss} cp (best ${before.best})`);
      else if (loss > 60) console.warn(`  ! ${s.at}: inaccuracy ${loss} cp (best ${before.best})`);
    }
    const end = await evaluate(w.final, DEPTH);
    const white = new Chess(w.final).turn() === 'w' ? end.score : -end.score;
    console.log(`  ${w.where}: final eval ${(white / 100).toFixed(2)} (White's view)`);
  }
  sf.kill();
}

const lines = COURSES.reduce((n, c) => n + c.lines.length, 0);
if (errors) { console.error(`${errors} problem(s)`); process.exit(1); }
console.log(`✓ ${COURSES.length} courses, ${lines} lines OK`);
