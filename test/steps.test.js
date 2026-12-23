import test from 'node:test';
import assert from 'node:assert/strict';
import { SudokuGame } from '../game.js';
import { StepPlayer } from '../steps.js';

function createFakeClock(start = 0) {
  let current = start;
  return {
    now: () => current,
    advance: (milliseconds) => {
      current += milliseconds;
    },
  };
}

function createDigitGame() {
  const clock = createFakeClock();
  const game = new SudokuGame(Array(81).fill(0), clock.now);
  game.start();
  game.select(0);
  clock.advance(1000);
  game.enter(5);
  game.select(1);
  clock.advance(500);
  game.enter(6);
  clock.advance(250);
  game.clear();
  game.select(0);
  clock.advance(250);
  game.enter(7);
  return { game, clock };
}

test('beginning, end, back, and forward reconstruct digit positions with deltas', () => {
  const { game } = createDigitGame();
  const sourceValues = [...game.values];
  const sourceEvents = game.events.map((event) => ({ ...event }));
  const player = new StepPlayer(game);

  assert.equal(player.total, 3);
  assert.equal(player.position, 0);
  assert.equal(player.currentEvent, null);
  assert.equal(player.game.values.every((value) => value === 0), true);
  assert.equal(player.elapsedMs, 0);
  assert.equal(player.deltaMs, 0);
  assert.equal(player.back(), false);
  assert.equal(player.beginning(), false);

  assert.equal(player.end(), true);
  assert.equal(player.position, 3);
  assert.equal(player.currentEvent.digit, 7);
  assert.equal(player.game.values[0], 7);
  assert.equal(player.game.values[1], 0);
  assert.equal(player.elapsedMs, 2000);
  assert.equal(player.deltaMs, 500);
  assert.equal(player.end(), false);

  assert.equal(player.back(), true);
  assert.equal(player.position, 2);
  assert.equal(player.currentEvent.digit, 6);
  assert.equal(player.game.values[0], 5);
  assert.equal(player.game.values[1], 6);
  assert.equal(player.elapsedMs, 1500);
  assert.equal(player.deltaMs, 500);

  assert.equal(player.back(), true);
  assert.equal(player.position, 1);
  assert.equal(player.currentEvent.digit, 5);
  assert.equal(player.game.values[0], 5);
  assert.equal(player.game.values[1], 0);
  assert.equal(player.elapsedMs, 1000);
  assert.equal(player.deltaMs, 1000);

  assert.equal(player.back(), true);
  assert.equal(player.position, 0);
  assert.equal(player.currentEvent, null);
  assert.equal(player.game.values.every((value) => value === 0), true);
  assert.equal(player.elapsedMs, 0);
  assert.equal(player.deltaMs, 0);
  assert.equal(player.back(), false);
  assert.equal(player.beginning(), false);

  assert.equal(player.forward(), true);
  assert.equal(player.position, 1);
  assert.equal(player.game.values[0], 5);
  assert.equal(player.forward(), true);
  assert.equal(player.position, 2);
  assert.equal(player.game.values[1], 6);
  assert.equal(player.forward(), true);
  assert.equal(player.position, 3);
  assert.equal(player.game.values[0], 7);
  assert.equal(player.game.values[1], 0);
  assert.equal(player.forward(), false);

  assert.equal(player.beginning(), true);
  assert.equal(player.position, 0);
  assert.equal(player.game.values.every((value) => value === 0), true);
  assert.equal(player.end(), true);
  assert.equal(player.position, 3);

  assert.deepEqual(game.values, sourceValues);
  assert.deepEqual(game.events, sourceEvents);
});

test('digit steps exclude later clears while the source game keeps them', () => {
  const { game, clock } = createDigitGame();
  game.clear();
  clock.advance(250);

  const player = new StepPlayer(game);
  assert.equal(player.position, 0);
  assert.equal(player.end(), true);

  assert.equal(player.total, 3);
  assert.equal(player.position, 3);
  assert.equal(player.game.values[0], 7);
  assert.equal(game.values[0], 0);
  assert.equal(player.elapsedMs, 2000);
  assert.equal(game.getElapsedMs(), 2250);
});

test('selection and solved events do not create extra digit steps', () => {
  const solution = Array.from({ length: 81 }, (_, index) => {
    const row = Math.floor(index / 9);
    const column = index % 9;
    return (row * 3 + Math.floor(row / 3) + column) % 9 + 1;
  });
  const puzzle = solution.map((value, index) => index === 0 ? 0 : value);
  const clock = createFakeClock();
  const game = new SudokuGame(puzzle, clock.now);
  game.select(0);
  clock.advance(100);
  game.enter(solution[0]);

  const player = new StepPlayer(game);
  assert.equal(player.position, 0);
  assert.equal(player.end(), true);

  assert.equal(player.total, 1);
  assert.equal(player.position, 1);
  assert.equal(player.currentEvent.type, 'enter');
  assert.equal(player.deltaMs, 100);
  assert.equal(player.game.solved, false);
  assert.equal(game.solved, true);
  assert.equal(player.back(), true);
  assert.equal(player.position, 0);
  assert.equal(player.forward(), true);
  assert.equal(player.game.values[0], solution[0]);
});

test('a game without digit entries has no steps', () => {
  const clock = createFakeClock();
  const game = new SudokuGame(Array(81).fill(0), clock.now);
  game.start();
  game.select(0);

  const player = new StepPlayer(game);

  assert.equal(player.total, 0);
  assert.equal(player.position, 0);
  assert.equal(player.currentEvent, null);
  assert.equal(player.elapsedMs, 0);
  assert.equal(player.deltaMs, 0);
  assert.equal(player.back(), false);
  assert.equal(player.forward(), false);
  assert.equal(player.beginning(), false);
  assert.equal(player.end(), false);
});
