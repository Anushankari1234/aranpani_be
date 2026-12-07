'use client';

import type { Piece } from 'chess.js';

const pieceSymbols: Record<Piece['type'], string> = {
  p: '♟',
  n: '♞',
  b: '♝',
  r: '♜',
  q: '♛',
  k: '♚',
};

export function ChessPiece({ piece }: { piece: Piece }) {
  return (
    <span
      className={`text-5xl leading-none select-none sm:text-6xl ${piece.color === 'w' ? 'text-[var(--piece-light)] drop-shadow-sm' : 'text-[var(--piece-dark)]'}`}
      aria-hidden="true"
    >
      {piece.color === 'w' ? pieceSymbols[piece.type] : pieceSymbols[piece.type].toLowerCase()}
    </span>
  );
}
