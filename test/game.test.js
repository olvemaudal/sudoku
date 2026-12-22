import test from 'node:test';
import assert from 'node:assert/strict';
import { PUZZLES } from '../puzzles.js';
import { SudokuGame } from '../game.js';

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

test('the four puzzles are newest first and have exactly one solution each', () => {
  assert.deepEqual(PUZZLES.map((puzzle) => puzzle.date), [
    '2025-12-22',
    '2025-12-21',
    '2025-12-20',
    '2025-12-19',
  ]);

  for (const { puzzle } of PUZZLES) {
    assert.equal(countSolutions(puzzle), 1);
  }
});

test('only puzzle metadata and givens are stored', () => {
  for (const puzzle of PUZZLES) {
    assert.deepEqual(Object.keys(puzzle).sort(), ['date', 'id', 'label', 'puzzle', 'source', 'title']);
    assert.equal(puzzle.puzzle.length, 81);
    assert.match(puzzle.source, /^https:\/\/sudokupad\.com\/nyt\//);
  }
});

test('the first editable cell is selected initially', () => {
  const game = new SudokuGame();

  assert.equal(game.selectedIndex, 0);
  assert.equal(game.isGiven(0), false);
  assert.equal(game.isGiven(2), true);
});

test('given and invalid cells cannot be selected', () => {
  const game = new SudokuGame();

  assert.equal(game.select(2), false);
  assert.equal(game.select(-1), false);
  assert.equal(game.select(81), false);
  assert.equal(game.select(1.5), false);
  assert.equal(game.selectedIndex, 0);
  assert.equal(game.values[2], 3);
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
  assert.equal(game.values[2], 3);
  assert.equal(game.puzzle[2], 3);
});

test('entries in one puzzle do not change another puzzle', () => {
  const first = new SudokuGame(PUZZLES[0].puzzle);
  const second = new SudokuGame(PUZZLES[1].puzzle);

  first.enter(4);
  assert.equal(first.values[0], 4);
  assert.equal(second.values[0], 0);
});

test('invalid puzzles are rejected', () => {
  assert.throws(() => new SudokuGame([]), TypeError);
  assert.throws(() => new SudokuGame(Array(81).fill(10)), TypeError);
  assert.throws(() => new SudokuGame(Array(81).fill(1.5)), TypeError);
});
