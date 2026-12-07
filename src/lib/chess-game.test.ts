import assert from 'node:assert/strict';
import test from 'node:test';
import { Chess } from 'chess.js';
import { createChessGame, getChessState, getGameStatus, movePiece } from './chess-game';

test('starts with the standard position and white to move', () => {
  const game = createChessGame();
  const state = getChessState(game);

  assert.equal(state.turn, 'w');
  assert.equal(state.status, 'playing');
  assert.equal(state.board.flat().filter(Boolean).length, 32);
});

test('returns legal destinations and moves a piece', () => {
  const game = createChessGame();
  const state = getChessState(game, 'e2');

  assert.deepEqual(state.legalMoves, ['e3', 'e4']);
  assert.equal(movePiece(game, 'e2', 'e4'), true);
  assert.equal(game.get('e4')?.type, 'p');
  assert.equal(game.turn(), 'b');
});

test('rejects an illegal move and captures pieces', () => {
  const game = new Chess();
  game.move('e4');
  game.move('d5');
  game.move('exd5');

  assert.equal(game.get('d5')?.color, 'w');
  assert.equal(movePiece(game, 'd5', 'd8'), false);
  assert.deepEqual(getChessState(game).capturedPieces.white, ['p']);
});

test('detects checkmate and prevents further moves', () => {
  const game = new Chess();
  for (const move of ['f3', 'e5', 'g4', 'Qh4#']) game.move(move);

  assert.equal(getGameStatus(game), 'checkmate');
  assert.equal(movePiece(game, 'a2', 'a3'), false);
});

test('detects stalemate', () => {
  const game = new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');

  assert.equal(getGameStatus(game), 'stalemate');
});

test('reset creates a fresh game state', () => {
  const game = createChessGame();
  movePiece(game, 'e2', 'e4');
  const freshGame = createChessGame();

  assert.equal(getChessState(freshGame).moveCount, 0);
  assert.equal(freshGame.get('e2')?.type, 'p');
});
