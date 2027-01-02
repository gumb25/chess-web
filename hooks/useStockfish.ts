'use client';

import { useEffect, useRef, useCallback, useState } from 'react';

export interface StockfishResult {
  /** Empty when the search was replaced by a newer one or the engine failed. */
  bestMove: string;
  score: string;
  pv: string[];
}

export interface SearchOptions {
  movetime: number;
  /** UCI moves played from `fen`, so the engine knows about repetitions. */
  moves?: string[];
  /** 0-20. Full strength when omitted. */
  skill?: number;
}

interface StockfishHook {
  getBestMove: (fen: string, options: SearchOptions) => Promise<StockfishResult>;
  isReady: boolean;
  /** The engine didn't load or stopped answering. */
  failed: boolean;
}

const EMPTY: StockfishResult = { bestMove: '', score: '0', pv: [] };
// Generous, because the first search also waits for the engine to download.
const ANSWER_TIMEOUT_MS = 60_000;

export function useStockfish(): StockfishHook {
  const workerRef = useRef<Worker | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [failed, setFailed] = useState(false);

  // Only the newest search has a resolver; older ones are resolved as EMPTY.
  const pendingRef = useRef<((v: StockfishResult) => void) | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const scoreRef = useRef('');
  const pvRef = useRef<string[]>([]);
  // Searches started that haven't reported `bestmove` yet. Every `go` yields
  // exactly one, so only the answer that brings this to 0 is the newest one.
  const outstandingRef = useRef(0);

  // Set when the worker itself died (e.g. the script failed to load).
  const deadRef = useRef(false);

  const settle = useCallback((result: StockfishResult) => {
    clearTimeout(timeoutRef.current);
    const resolve = pendingRef.current;
    pendingRef.current = null;
    resolve?.(result);
  }, []);

  useEffect(() => {
    const worker = new Worker('/stockfish.js');
    workerRef.current = worker;
    outstandingRef.current = 0;
    deadRef.current = false;

    worker.onmessage = (e: MessageEvent) => {
      const line: string = typeof e.data === 'string' ? e.data : '';
      if (!line) return;

      if (line === 'uciok') {
        worker.postMessage('setoption name Hash value 32');
        worker.postMessage('isready');
      } else if (line === 'readyok') {
        setIsReady(true);
      } else if (line.startsWith('info')) {
        // Bound lines are provisional: their score is a limit, not a value,
        // and their line is cut to a move or two.
        if (outstandingRef.current !== 1 || /\b(lower|upper)bound\b/.test(line)) return;
        const score = line.match(/score (cp|mate) (-?\d+)/);
        if (score) {
          const val = parseInt(score[2]);
          scoreRef.current = score[1] === 'cp' ? `${val}` : val > 0 ? `M${val}` : `-M${Math.abs(val)}`;
        }
        const pv = line.match(/ pv (.+)/);
        if (pv) pvRef.current = pv[1].trim().split(' ');
      } else if (line.startsWith('bestmove')) {
        outstandingRef.current = Math.max(0, outstandingRef.current - 1);
        if (outstandingRef.current > 0) return; // answer to a replaced search
        const best = line.split(' ')[1] ?? '';
        setFailed(false);
        settle({ bestMove: best === '(none)' ? '' : best, score: scoreRef.current, pv: pvRef.current });
      }
    };

    worker.onerror = (e) => {
      console.error('Stockfish error:', e.message);
      deadRef.current = true;
      setFailed(true);
      settle(EMPTY);
    };
    worker.postMessage('uci');

    return () => {
      worker.terminate();
      workerRef.current = null;
      settle(EMPTY);
    };
  }, [settle]);

  const getBestMove = useCallback((fen: string, { movetime, moves = [], skill = 20 }: SearchOptions) => {
    return new Promise<StockfishResult>(resolve => {
      const worker = workerRef.current;
      if (!worker || deadRef.current) { resolve(EMPTY); return; }
      settle(EMPTY);
      pendingRef.current = resolve;
      timeoutRef.current = setTimeout(() => { setFailed(true); settle(EMPTY); }, ANSWER_TIMEOUT_MS + movetime);
      scoreRef.current = '';
      pvRef.current = [];
      if (outstandingRef.current > 0) worker.postMessage('stop');
      outstandingRef.current++;
      worker.postMessage(`setoption name Skill Level value ${skill}`);
      worker.postMessage(`position fen ${fen}${moves.length ? ` moves ${moves.join(' ')}` : ''}`);
      worker.postMessage(`go movetime ${movetime}`);
    });
  }, [settle]);

  return { getBestMove, isReady, failed };
}
