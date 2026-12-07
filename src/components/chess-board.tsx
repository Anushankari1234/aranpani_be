'use client';

import { useCallback, useState } from 'react';
import type { Piece, Square } from 'chess.js';
import { ChessPiece } from '@/components/chess-piece';
import { GameStatus } from '@/components/game-status';
import { createChessGame, getChessState, movePiece, type ChessState } from '@/lib/chess-game';

const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const pieceNames: Record<Piece['type'], string> = {
  p: 'pawn',
  n: 'knight',
  b: 'bishop',
  r: 'rook',
  q: 'queen',
  k: 'king',
};

function squareName(row: number, column: number): Square {
  return `${files[column]}${8 - row}` as Square;
}

export function ChessBoard() {
  const [game, setGame] = useState(createChessGame);
  const [state, setState] = useState<ChessState>(() => getChessState(game));

  const handleSquareClick = useCallback(
    (square: Square) => {
      if (state.status === 'checkmate' || state.status === 'stalemate' || state.status === 'draw')
        return;

      const selectedPiece = state.selectedSquare ? game.get(state.selectedSquare) : null;
      const clickedPiece = game.get(square);

      if (state.selectedSquare && state.legalMoves.includes(square)) {
        const moved = movePiece(game, state.selectedSquare, square);
        if (moved) {
          setState(getChessState(game));
        }
        return;
      }

      if (clickedPiece?.color === state.turn) {
        setState(getChessState(game, square));
        return;
      }

      if (selectedPiece) setState(getChessState(game));
    },
    [game, state]
  );

  function startNewGame() {
    const newGame = createChessGame();
    setGame(newGame);
    setState(getChessState(newGame));
  }

  return (
    <div className="flex w-full max-w-3xl flex-col gap-6 lg:flex-row lg:items-start">
      <div className="game-enter min-w-0 flex-1">
        <div
          className="text-muted-foreground mb-3 flex justify-between px-1 text-xs font-medium tracking-[0.14em] uppercase"
          aria-hidden="true"
        >
          <span>Black</span>
          <span>White</span>
        </div>
        <div className="rounded-container overflow-hidden border-8 border-[var(--board-frame)] bg-[var(--board-frame)] shadow-lg">
          <div className="grid aspect-square grid-cols-8" role="grid" aria-label="Chess board">
            {state.board.map((row, rowIndex) =>
              row.map((piece, columnIndex) => {
                const square = squareName(rowIndex, columnIndex);
                const isLight = (rowIndex + columnIndex) % 2 === 0;
                const isSelected = state.selectedSquare === square;
                const isLegalMove = state.legalMoves.includes(square);
                const label = piece
                  ? `${piece.color === 'w' ? 'White' : 'Black'} ${pieceNames[piece.type]} on ${square}`
                  : `Empty square ${square}`;

                return (
                  <button
                    key={square}
                    type="button"
                    role="gridcell"
                    aria-label={label}
                    onClick={() => handleSquareClick(square)}
                    className={`focus-visible:outline-ring relative flex aspect-square items-center justify-center transition duration-150 focus-visible:z-10 focus-visible:outline-4 ${isLight ? 'bg-[var(--board-light)]' : 'bg-[var(--board-dark)]'} ${isSelected ? 'ring-accent ring-4 ring-inset' : ''}`}
                  >
                    {isLegalMove && (
                      <span
                        className="bg-primary/70 absolute h-4 w-4 rounded-full md:h-5 md:w-5"
                        aria-hidden="true"
                      />
                    )}
                    {piece && <ChessPiece piece={piece} />}
                    {rowIndex === 7 && (
                      <span
                        className={`absolute bottom-0.5 left-1 text-[0.65rem] font-semibold ${isLight ? 'text-[var(--board-dark)]' : 'text-[var(--board-light)]'}`}
                        aria-hidden="true"
                      >
                        {files[columnIndex]}
                      </span>
                    )}
                    {columnIndex === 0 && (
                      <span
                        className={`absolute top-0.5 left-1 text-[0.65rem] font-semibold ${isLight ? 'text-[var(--board-dark)]' : 'text-[var(--board-light)]'}`}
                        aria-hidden="true"
                      >
                        {8 - rowIndex}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
        <p className="text-muted-foreground mt-3 text-center text-sm">
          Select a piece, then choose a highlighted square.
        </p>
      </div>
      <GameStatus
        turn={state.turn}
        status={state.status}
        capturedPieces={state.capturedPieces}
        moveCount={state.moveCount}
        onNewGame={startNewGame}
      />
    </div>
  );
}
