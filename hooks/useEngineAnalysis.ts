'use client';

import { useState, useEffect } from 'react';
import { Chess, Square } from 'chess.js';
import type { Arrow } from '@/components/ChessBoard';
import { useStockfish } from './useStockfish';

// Flip the sign of a Stockfish score string ("45", "-45", "M3", "-M3").
function negateScore(s: string): string {
  if (!s || s === '0') return s;
  return s.startsWith('-') ? s.slice(1) : `-${s}`;
}

interface Analysis {
  fen: string;
  score: string;
  arrows: Arrow[];
  pv: string[];
}

// Continuously evaluates `fen` with a dedicated Stockfish worker. Results are
// keyed by FEN so a slow answer for an old position can never be shown on a
// newer one.
export function useEngineAnalysis(fen: string, movetime = 800) {
  const { getBestMove, isReady, failed } = useStockfish();
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const chess = new Chess(fen);
  const isMate = chess.isCheckmate();
  const isOver = isMate || chess.isStalemate() || chess.isDraw();
  const sideToMove = chess.turn();

  useEffect(() => {
    if (!isReady || isOver) return;
    let cancelled = false;
    getBestMove(fen, { movetime }).then(result => {
      if (cancelled || !result.bestMove) return;
      // Stockfish reports the score relative to the side to move. Normalize
      // it so the eval bar is always from White's perspective.
      const score = sideToMove === 'b' ? negateScore(result.score) : result.score;
      const arrows: Arrow[] = [{
        from: result.bestMove.slice(0, 2) as Square,
        to: result.bestMove.slice(2, 4) as Square,
        color: '#4f8fe8',
        opacity: 0.82,
      }];
      setAnalysis({ fen, score, arrows, pv: result.pv });
    });
    return () => { cancelled = true; };
  }, [fen, isReady, isOver, sideToMove, getBestMove, movetime]);

  const isCurrent = analysis?.fen === fen;
  // Keep showing the previous score while the new one is computed so the bar
  // slides instead of snapping back to 0.
  const evalScore = isOver
    ? (isMate ? (sideToMove === 'w' ? '-M0' : 'M0') : '0')
    : (analysis?.score ?? '0');

  return {
    isReady,
    failed,
    isAnalyzing: isReady && !failed && !isOver && !isCurrent,
    evalScore,
    arrows: !isOver && isCurrent ? analysis.arrows : [],
    pv: !isOver && isCurrent ? analysis.pv : [],
  };
}

// Eval bar fill (White's share, 0-100) and label for a normalized score.
export function evalBar(evalScore: string): { whiteAdvantage: number; label: string } {
  const isMate = evalScore.includes('M');
  const evalNum = parseFloat(evalScore.replace('M', '')) || 0;
  if (isMate) {
    const whiteAdvantage = evalScore.startsWith('-') ? 0 : 100;
    return { whiteAdvantage, label: evalNum === 0 ? '#' : evalScore };
  }
  return {
    whiteAdvantage: Math.min(100, Math.max(0, 50 + evalNum / 10)),
    label: `${evalNum > 0 ? '+' : ''}${(evalNum / 100).toFixed(2)}`,
  };
}
