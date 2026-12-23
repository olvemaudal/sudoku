import test from 'node:test';
import assert from 'node:assert/strict';
import { PUZZLES } from '../puzzles.js';
import { formatTime, SudokuGame } from '../game.js';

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

function createFakeClock(start = 0) {
  let current = start;
  return {
    now: () => current,
    advance: (milliseconds) => {
      current += milliseconds;
    },
  };
}

function createSingleCellPuzzle() {
  const solution = Array.from({ length: 81 }, (_, index) => {
    const row = Math.floor(index / 9);
    const column = index % 9;
    return (row * 3 + Math.floor(row / 3) + column) % 9 + 1;
  });
  const puzzle = solution.map((value, index) => index === 0 ? 0 : value);
  return { puzzle, solution };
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

test('puzzle metadata, givens, and check solutions are stored', () => {
  for (const puzzle of PUZZLES) {
    assert.deepEqual(Object.keys(puzzle).sort(), ['date', 'id', 'label', 'puzzle', 'solution', 'source', 'title']);
    assert.equal(puzzle.puzzle.length, 81);
    assert.match(puzzle.source, /^https:\/\/sudokupad\.com\/nyt\//);
    assert.match(puzzle.solution, /^[1-9]{81}$/);
    assert.equal(new SudokuGame([...puzzle.solution].map(Number)).isSolved(), true);

    puzzle.puzzle.forEach((value, index) => {
      if (value !== 0) {
        assert.equal(String(value), puzzle.solution[index]);
      }
    });
  }
});

test('check finds only wrong user-entered digits', () => {
  const game = new SudokuGame(PUZZLES[0].puzzle);
  const { solution } = PUZZLES[0];
  const correctDigit = Number(solution[0]);
  const wrongDigit = correctDigit % 9 + 1;

  game.enter(wrongDigit);
  game.select(1);
  game.enter(Number(solution[1]));

  assert.deepEqual([...game.findWrongCells(solution)], [0]);

  game.select(0);
  game.enter(correctDigit);
  assert.deepEqual([...game.findWrongCells(solution)], []);
  assert.throws(() => game.findWrongCells(''), TypeError);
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
  second.enter(8);
  assert.equal(first.values[0], 4);
  assert.equal(second.values[0], 8);
});

test('restart resets only the active game and starts a fresh clock', () => {
  const { puzzle, solution } = createSingleCellPuzzle();
  const clock = createFakeClock(1000);
  const game = new SudokuGame(puzzle, clock.now);
  const other = new SudokuGame(PUZZLES[0].puzzle, clock.now);

  game.start();
  other.enter(4);
  clock.advance(750);
  game.enter(solution[0]);
  assert.equal(game.solved, true);

  clock.advance(500);
  game.restart();

  assert.deepEqual(game.values, puzzle);
  assert.equal(game.selectedIndex, 0);
  assert.equal(game.solved, false);
  assert.deepEqual(game.events, []);
  assert.equal(game.getElapsedMs(), 0);
  assert.equal(other.values[0], 4);

  clock.advance(250);
  assert.equal(game.getElapsedMs(), 250);
  assert.equal(game.enter(solution[0]), true);
  assert.equal(game.solved, true);
});

test('invalid puzzles are rejected', () => {
  assert.throws(() => new SudokuGame([]), TypeError);
  assert.throws(() => new SudokuGame(Array(81).fill(10)), TypeError);
  assert.throws(() => new SudokuGame(Array(81).fill(1.5)), TypeError);
});

test('time is formatted as minutes and seconds with optional hours', () => {
  assert.equal(formatTime(0), '00:00');
  assert.equal(formatTime(59999), '00:59');
  assert.equal(formatTime(60000), '01:00');
  assert.equal(formatTime(3661000), '1:01:01');
});

test('events record the action, cell, digit, and elapsed time', () => {
  const clock = createFakeClock(1000);
  const game = new SudokuGame(PUZZLES[0].puzzle, clock.now);

  clock.advance(5000);
  assert.equal(game.getElapsedMs(), 0);
  game.select(0);
  clock.advance(250);
  game.enter(4);
  clock.advance(250);
  game.clear();

  assert.deepEqual(game.events, [
    { type: 'select', cellIndex: 0, digit: 0, time: 0 },
    { type: 'enter', cellIndex: 0, digit: 4, time: 250 },
    { type: 'clear', cellIndex: 0, digit: 0, time: 500 },
  ]);
});

test('pausing and resuming excludes inactive time', () => {
  const clock = createFakeClock();
  const game = new SudokuGame(PUZZLES[0].puzzle, clock.now);

  game.select(0);
  clock.advance(400);
  game.pause();
  assert.equal(game.getElapsedMs(), 400);
  clock.advance(5000);
  assert.equal(game.getElapsedMs(), 400);
  game.start();
  clock.advance(600);
  assert.equal(game.getElapsedMs(), 1000);
});

test('an incorrect full grid is not marked and the clock continues', () => {
  const { puzzle, solution } = createSingleCellPuzzle();
  const clock = createFakeClock();
  const game = new SudokuGame(puzzle, clock.now);
  const wrongDigit = solution[0] % 9 + 1;

  game.select(0);
  clock.advance(1000);
  game.enter(wrongDigit);

  assert.equal(game.values.every((value) => value !== 0), true);
  assert.equal(game.solved, false);
  assert.equal(game.isSolved(), false);
  assert.equal(game.events.some((event) => event.type === 'solved'), false);
  assert.equal(game.getElapsedMs(), 1000);
  clock.advance(1000);
  assert.equal(game.getElapsedMs(), 2000);

  game.enter(solution[0]);
  assert.equal(game.solved, true);
  assert.equal(game.getElapsedMs(), 2000);
  assert.equal(game.events.at(-1).type, 'solved');
  assert.equal(game.events.at(-1).time, 2000);
});

test('a valid solve stops the clock and locks further input', () => {
  const { puzzle, solution } = createSingleCellPuzzle();
  const clock = createFakeClock();
  const game = new SudokuGame(puzzle, clock.now);

  game.select(0);
  clock.advance(750);
  game.enter(solution[0]);

  assert.equal(game.solved, true);
  assert.equal(game.getElapsedMs(), 750);
  assert.deepEqual(game.events.at(-1), {
    type: 'solved',
    cellIndex: 0,
    digit: solution[0],
    time: 750,
  });
  clock.advance(5000);
  assert.equal(game.getElapsedMs(), 750);
  assert.equal(game.enter(1), false);
  assert.equal(game.clear(), false);
  assert.equal(game.select(0), false);
});

test('replay events rebuild the final state without recording new events', () => {
  const { puzzle, solution } = createSingleCellPuzzle();
  const clock = createFakeClock();
  const game = new SudokuGame(puzzle, clock.now);
  const wrongDigit = solution[0] % 9 + 1;

  game.select(0);
  clock.advance(100);
  game.enter(wrongDigit);
  clock.advance(100);
  game.clear();
  clock.advance(100);
  game.enter(solution[0]);

  const replay = new SudokuGame(puzzle, clock.now);
  replay.selectedIndex = null;
  for (const event of game.events) {
    replay.applyReplayEvent(event);
  }

  assert.deepEqual(replay.values, game.values);
  assert.equal(replay.solved, true);
  assert.equal(replay.events.length, 0);
  assert.equal(replay.getElapsedMs(), 0);
});
