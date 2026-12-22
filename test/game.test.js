import test from 'node:test';
import assert from 'node:assert/strict';
import { PUZZLE, SudokuGame } from '../game.js';

function countSolutions(puzzle, limit = 2) {
  const board = [...puzzle];
  let count = 0;

  function solve() {
    const index = board.indexOf(0);

    if (index === -1) {
      count += 1;
      return;
    }

    const row = Math.floor(index / 9);
    const column = index % 9;
    const boxRow = Math.floor(row / 3) * 3;
    const boxColumn = Math.floor(column / 3) * 3;
    const used = new Set();

    for (let offset = 0; offset < 9; offset += 1) {
      used.add(board[row * 9 + offset]);
      used.add(board[offset * 9 + column]);
    }

    for (let rowOffset = 0; rowOffset < 3; rowOffset += 1) {
      for (let columnOffset = 0; columnOffset < 3; columnOffset += 1) {
        used.add(board[(boxRow + rowOffset) * 9 + boxColumn + columnOffset]);
      }
    }

    for (let digit = 1; digit <= 9; digit += 1) {
      if (used.has(digit)) {
        continue;
      }

      board[index] = digit;
      solve();
      board[index] = 0;

      if (count >= limit) {
        return;
      }
    }
  }

  solve();
  return count;
}

test('the puzzle has exactly one solution', () => {
  assert.equal(countSolutions(PUZZLE), 1);
});

test('the first editable cell is selected initially', () => {
  const game = new SudokuGame();

  assert.equal(game.selectedIndex, 0);
  assert.equal(game.isGiven(0), false);
  assert.equal(game.isGiven(3), true);
});

test('given and invalid cells cannot be selected', () => {
  const game = new SudokuGame();

  assert.equal(game.select(3), false);
  assert.equal(game.select(-1), false);
  assert.equal(game.select(81), false);
  assert.equal(game.select(1.5), false);
  assert.equal(game.selectedIndex, 0);
  assert.equal(game.values[3], 2);
});

test('digits can be entered and replaced without changing the puzzle', () => {
  const game = new SudokuGame();

  assert.equal(game.enter(4), true);
  assert.equal(game.values[0], 4);
  assert.equal(game.enter(8), true);
  assert.equal(game.values[0], 8);
  assert.equal(game.puzzle[0], 0);
  assert.equal(game.enter(0), false);
  assert.equal(game.enter(10), false);
  assert.equal(game.values[0], 8);
});

test('the clear action empties only the selected editable cell', () => {
  const game = new SudokuGame();

  game.enter(5);
  assert.equal(game.clear(), true);
  assert.equal(game.values[0], 0);
  assert.equal(game.values[3], 2);
  assert.equal(game.puzzle[3], 2);
});

test('invalid puzzles are rejected', () => {
  assert.throws(() => new SudokuGame([]), TypeError);
  assert.throws(() => new SudokuGame(Array(81).fill(10)), TypeError);
  assert.throws(() => new SudokuGame(Array(81).fill(1.5)), TypeError);
});
