'use client';

import type { Color, Piece } from 'chess.js';
import type { GameStatus } from '@/lib/chess-game';

const pieceSymbols: Record<Piece['type'], string> = {
  p: '♟',
  n: '♞',
  b: '♝',
  r: '♜',
  q: '♛',
  k: '♚',
};

const pieceNames: Record<Piece['type'], string> = {
  p: 'pawn',
  n: 'knight',
  b: 'bishop',
  r: 'rook',
  q: 'queen',
  k: 'king',
};

function CapturedPieces({ pieces, color }: { pieces: Piece['type'][]; color: Color }) {
  return (
    <div
      className="flex min-h-7 flex-wrap items-center gap-0.5"
      aria-label={`${color === 'w' ? 'White' : 'Black'} captured pieces`}
    >
      {pieces.length > 0 ? (
        pieces.map((piece, index) => (
          <span
            key={`${piece}-${index}`}
            className="text-muted-foreground text-xl leading-none"
            title={pieceNames[piece]}
          >
            {color === 'w' ? pieceSymbols[piece] : pieceSymbols[piece].toLowerCase()}
          </span>
        ))
      ) : (
        <span className="text-muted-foreground text-sm">None yet</span>
      )}
    </div>
  );
}

export function GameStatus({
  turn,
  status,
  capturedPieces,
  moveCount,
  onNewGame,
}: {
  turn: Color;
  status: GameStatus;
  capturedPieces: { white: Piece['type'][]; black: Piece['type'][] };
  moveCount: number;
  onNewGame: () => void;
}) {
  const gameOver = status === 'checkmate' || status === 'stalemate' || status === 'draw';
  const activePlayer = turn === 'w' ? 'White' : 'Black';
  const title = gameOver
    ? status === 'checkmate'
      ? `${activePlayer === 'White' ? 'Black' : 'White'} wins`
      : status === 'stalemate'
        ? 'Stalemate'
        : 'Draw'
    : `${activePlayer} to move`;
  const detail = gameOver
    ? status === 'checkmate'
      ? 'Checkmate. Start a new game to play again.'
      : status === 'stalemate'
        ? 'No legal moves remain, but neither king is in check.'
        : 'The game has ended in a draw.'
    : status === 'check'
      ? `${activePlayer} is in check.`
      : 'Choose a piece to see its legal moves.';

  return (
    <aside
      className="game-enter rounded-container border-border bg-card flex w-full max-w-xl flex-col gap-6 border p-6 shadow-[0_12px_32px_rgb(32_37_31/0.08)] lg:max-w-xs"
      aria-live="polite"
    >
      <div>
        <p className="text-muted-foreground text-sm font-medium tracking-[0.14em] uppercase">
          Local game
        </p>
        <h1 className="font-heading mt-2 text-3xl font-semibold tracking-tight text-balance">
          {title}
        </h1>
        <p className="text-muted-foreground mt-2 text-base leading-6">{detail}</p>
      </div>
      <div className="border-border grid gap-4 border-y py-4">
        <div>
          <p className="text-muted-foreground text-sm font-medium">White captured</p>
          <CapturedPieces pieces={capturedPieces.white} color="w" />
        </div>
        <div>
          <p className="text-muted-foreground text-sm font-medium">Black captured</p>
          <CapturedPieces pieces={capturedPieces.black} color="b" />
        </div>
      </div>
      <div className="text-muted-foreground flex items-center justify-between text-sm">
        <span>{Math.ceil(moveCount / 2)} moves played</span>
        <span className="bg-muted text-foreground inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-medium">
          <span
            className={`h-2 w-2 rounded-full ${turn === 'w' ? 'bg-card ring-foreground/30 ring-1' : 'bg-foreground'}`}
            aria-hidden="true"
          />
          {gameOver ? 'Game over' : activePlayer}
        </span>
      </div>
      <button
        type="button"
        onClick={onNewGame}
        className="rounded-control bg-primary text-primary-foreground focus-visible:outline-ring min-h-11 px-4 py-2.5 font-medium transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.98]"
      >
        New game
      </button>
    </aside>
  );
}
