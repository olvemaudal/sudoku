import { PUZZLES } from './puzzles.js?v=20251222-restart';

function isValidUnit(unit) {
  return unit.every((value) => Number.isInteger(value) && value >= 1 && value <= 9)
    && new Set(unit).size === 9;
}

export function formatTime(milliseconds) {
  const totalSeconds = Math.floor(Math.max(0, milliseconds) / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export class SudokuGame {
  constructor(puzzle = PUZZLES[0].puzzle, now = Date.now) {
    const valid = Array.isArray(puzzle)
      && puzzle.length === 81
      && puzzle.every((value) => Number.isInteger(value) && value >= 0 && value <= 9);

    if (!valid) {
      throw new TypeError('Puzzle must contain 81 digits from 0 to 9.');
    }

    this.now = now;
    this.puzzle = [...puzzle];
    this.values = [...puzzle];
    this.selectedIndex = this.values.findIndex((value) => value === 0);
    this.elapsedMs = 0;
    this.startedAt = null;
    this.solved = false;
    this.events = [];

    if (this.selectedIndex === -1) {
      this.selectedIndex = null;
    }
  }

  restart() {
    this.values = [...this.puzzle];
    this.selectedIndex = this.values.findIndex((value) => value === 0);

    if (this.selectedIndex === -1) {
      this.selectedIndex = null;
    }

    this.elapsedMs = 0;
    this.startedAt = null;
    this.solved = false;
    this.events = [];
    this.start();
  }

  getElapsedMs() {
    return this.elapsedMs + (this.startedAt === null ? 0 : this.now() - this.startedAt);
  }

  start() {
    if (this.solved || this.startedAt !== null) {
      return;
    }

    this.startedAt = this.now();
  }

  pause() {
    if (this.startedAt === null) {
      return;
    }

    this.elapsedMs += this.now() - this.startedAt;
    this.startedAt = null;
  }

  record(type, cellIndex, digit) {
    this.events.push({ type, cellIndex, digit, time: this.getElapsedMs() });
  }

  isGiven(index) {
    return this.puzzle[index] !== 0;
  }

  select(index) {
    if (this.solved || !Number.isInteger(index) || index < 0 || index >= this.values.length || this.isGiven(index)) {
      return false;
    }

    this.start();
    this.selectedIndex = index;
    this.record('select', index, this.values[index]);
    return true;
  }

  enter(digit) {
    if (this.solved || this.selectedIndex === null || !Number.isInteger(digit) || digit < 1 || digit > 9) {
      return false;
    }

    this.start();
    this.values[this.selectedIndex] = digit;
    this.record('enter', this.selectedIndex, digit);

    if (this.values.every((value) => value !== 0) && this.isSolved()) {
      this.solved = true;
      this.pause();
      this.record('solved', this.selectedIndex, digit);
    }

    return true;
  }

  clear() {
    if (this.solved || this.selectedIndex === null) {
      return false;
    }

    this.start();
    this.values[this.selectedIndex] = 0;
    this.record('clear', this.selectedIndex, 0);
    return true;
  }

  isSolved() {
    for (let index = 0; index < 9; index += 1) {
      const row = this.values.slice(index * 9, index * 9 + 9);
      const column = Array.from({ length: 9 }, (_, rowIndex) => this.values[rowIndex * 9 + index]);
      const boxRow = Math.floor(index / 3) * 3;
      const boxColumn = (index % 3) * 3;
      const box = [];

      for (let rowOffset = 0; rowOffset < 3; rowOffset += 1) {
        for (let columnOffset = 0; columnOffset < 3; columnOffset += 1) {
          box.push(this.values[(boxRow + rowOffset) * 9 + boxColumn + columnOffset]);
        }
      }

      if (!isValidUnit(row) || !isValidUnit(column) || !isValidUnit(box)) {
        return false;
      }
    }

    return true;
  }

  findWrongCells(solution) {
    if (typeof solution !== 'string' || !/^[1-9]{81}$/.test(solution)) {
      throw new TypeError('Solution must contain 81 digits from 1 to 9.');
    }

    const wrong = new Set();

    this.values.forEach((value, index) => {
      if (!this.isGiven(index) && value !== 0 && String(value) !== solution[index]) {
        wrong.add(index);
      }
    });

    return wrong;
  }

  applyReplayEvent({ type, cellIndex, digit }) {
    if (type === 'select') {
      this.selectedIndex = cellIndex;
      return;
    }

    if (type === 'enter' || type === 'clear') {
      this.selectedIndex = cellIndex;
      this.values[cellIndex] = digit;
      return;
    }

    if (type === 'solved') {
      this.selectedIndex = cellIndex;
      this.solved = true;
    }
  }
}
