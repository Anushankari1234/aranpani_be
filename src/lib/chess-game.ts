import { Chess, type Color, type Piece, type Square } from 'chess.js';

export type GameStatus = 'playing' | 'check' | 'checkmate' | 'stalemate' | 'draw';

export type ChessState = {
  board: (Piece | null)[][];
  turn: Color;
  selectedSquare: Square | null;
  legalMoves: Square[];
  capturedPieces: { white: Piece['type'][]; black: Piece['type'][] };
  status: GameStatus;
  moveCount: number;
};

export function createChessGame(): Chess {
  return new Chess();
}

export function getGameStatus(game: Chess): GameStatus {
  if (game.isCheckmate()) return 'checkmate';
  if (game.isStalemate()) return 'stalemate';
  if (game.isDraw()) return 'draw';
  if (game.isCheck()) return 'check';
  return 'playing';
}

export function getCapturedPieces(game: Chess): ChessState['capturedPieces'] {
  const capturedPieces: ChessState['capturedPieces'] = { white: [], black: [] };

  for (const move of game.history({ verbose: true })) {
    if (move.captured) {
      const capturedBy = move.color === 'w' ? 'white' : 'black';
      capturedPieces[capturedBy].push(move.captured);
    }
  }

  return capturedPieces;
}

export function getChessState(game: Chess, selectedSquare: Square | null = null): ChessState {
  const legalMoves = selectedSquare
    ? game.moves({ square: selectedSquare, verbose: true }).map((move) => move.to)
    : [];

  return {
    board: game.board(),
    turn: game.turn(),
    selectedSquare,
    legalMoves,
    capturedPieces: getCapturedPieces(game),
    status: getGameStatus(game),
    moveCount: game.history().length,
  };
}

export function movePiece(game: Chess, from: Square, to: Square): boolean {
  if (game.isGameOver()) return false;

  try {
    return game.move({ from, to, promotion: 'q' }) !== null;
  } catch {
    return false;
  }
}
