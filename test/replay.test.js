import test from 'node:test';
import assert from 'node:assert/strict';
import { SudokuGame } from '../game.js';
import { ReplayPlayer } from '../replay.js';

function createFakeClock(start = 0) {
  let current = start;
  return {
    now: () => current,
    advance: (milliseconds) => {
      current += milliseconds;
    },
  };
}

function createSolvedGame() {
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
  return game;
}

test('replay applies events at their recorded times and finishes at the solved state', () => {
  const source = createSolvedGame();
  const scheduled = new Map();
  const eventTypes = [];
  let nextId = 1;
  let now = 5000;
  let finishedGame = null;

  const player = new ReplayPlayer(source, {
    now: () => now,
    schedule: (callback, delay) => {
      const id = nextId;
      nextId += 1;
      scheduled.set(id, { callback, delay });
      return id;
    },
    cancel: (id) => scheduled.delete(id),
    onEvent: (event) => eventTypes.push(event.type),
    onFinish: (game) => {
      finishedGame = game;
    },
  });

  function runNext() {
    const [id, task] = scheduled.entries().next().value;
    scheduled.delete(id);
    task.callback();
  }

  assert.equal(player.getElapsedMs(), 0);
  player.start();
  assert.equal([...scheduled.values()][0].delay, 0);
  now += 50;
  assert.equal(player.getElapsedMs(), 50);
  runNext();
  assert.equal([...scheduled.values()][0].delay, 50);
  now += 50;
  runNext();
  assert.equal([...scheduled.values()][0].delay, 0);
  runNext();

  assert.deepEqual(eventTypes, ['select', 'enter', 'solved']);
  assert.equal(finishedGame, source);
  assert.deepEqual(player.game.values, source.values);
  assert.equal(player.game.solved, true);
  assert.equal(player.game.events.length, 0);
  assert.equal(player.getElapsedMs(), 100);
});

test('stopping replay cancels the pending event and returns the source game', () => {
  const source = createSolvedGame();
  const scheduled = new Map();
  let nextId = 1;
  let finishedGame = null;
  const player = new ReplayPlayer(source, {
    schedule: (callback, delay) => {
      const id = nextId;
      nextId += 1;
      scheduled.set(id, { callback, delay });
      return id;
    },
    cancel: (id) => scheduled.delete(id),
    onFinish: (game) => {
      finishedGame = game;
    },
  });

  player.start();
  const pendingId = [...scheduled.keys()][0];
  player.stop();

  assert.equal(scheduled.has(pendingId), false);
  assert.equal(player.finished, true);
  assert.equal(finishedGame, source);
});

test('replay elapsed time is capped at the recorded solve duration', () => {
  const source = createSolvedGame();
  let now = 1000;
  const player = new ReplayPlayer(source, {
    now: () => now,
    schedule: () => 1,
    cancel: () => {},
  });

  player.start();
  now += 500;
  assert.equal(player.getElapsedMs(), 100);
  player.stop();
});

test('10x replay preserves the initial delay and supports an in-progress game', () => {
  const clock = createFakeClock();
  const source = new SudokuGame(Array(81).fill(0), clock.now);
  source.start();
  clock.advance(1000);
  source.select(0);
  clock.advance(1000);
  source.enter(4);

  const scheduled = [];
  let now = 5000;
  const player = new ReplayPlayer(source, {
    speed: 10,
    now: () => now,
    schedule: (callback, delay) => {
      scheduled.push({ callback, delay });
      return scheduled.length;
    },
    cancel: () => {},
  });

  function runNext() {
    scheduled.shift().callback();
  }

  player.start();
  assert.equal(scheduled[0].delay, 100);
  now += 50;
  assert.equal(player.getElapsedMs(), 500);
  now += 50;
  runNext();
  assert.equal(scheduled[0].delay, 100);
  now += 100;
  runNext();

  assert.equal(player.finished, true);
  assert.equal(player.game.values[0], 4);
  assert.equal(player.game.solved, false);
  assert.equal(player.game.events.length, 0);
  assert.equal(player.getElapsedMs(), 2000);
});

test('replay preserves trailing idle time', () => {
  const clock = createFakeClock();
  const source = new SudokuGame(Array(81).fill(0), clock.now);
  source.start();
  source.select(0);
  clock.advance(1000);

  const scheduled = [];
  let now = 0;
  const player = new ReplayPlayer(source, {
    speed: 10,
    now: () => now,
    schedule: (callback, delay) => {
      scheduled.push({ callback, delay });
      return scheduled.length;
    },
    cancel: () => {},
  });

  player.start();
  assert.equal(scheduled[0].delay, 0);
  scheduled.shift().callback();
  assert.equal(player.finished, false);
  assert.equal(scheduled[0].delay, 100);
  now += 100;
  scheduled.shift().callback();

  assert.equal(player.finished, true);
  assert.equal(player.getElapsedMs(), 1000);
});

test('minimum frame timing keeps rapid replay actions visible', () => {
  const clock = createFakeClock();
  const source = new SudokuGame(Array(81).fill(0), clock.now);
  source.start();
  source.select(0);
  clock.advance(10);
  source.enter(1);
  clock.advance(10);
  source.enter(2);

  const scheduled = [];
  let now = 0;
  const player = new ReplayPlayer(source, {
    speed: 10,
    minimumFrameMs: 80,
    now: () => now,
    schedule: (callback, delay) => {
      scheduled.push({ callback, delay });
      return scheduled.length;
    },
    cancel: () => {},
  });

  player.start();
  assert.equal(scheduled[0].delay, 80);
  now += 80;
  scheduled.shift().callback();
  assert.equal(scheduled[0].delay, 80);
});

test('invalid replay speeds and frame times are rejected', () => {
  const source = createSolvedGame();
  assert.throws(() => new ReplayPlayer(source, { speed: 0 }), TypeError);
  assert.throws(() => new ReplayPlayer(source, { speed: -1 }), TypeError);
  assert.throws(() => new ReplayPlayer(source, { minimumFrameMs: -1 }), TypeError);
});
