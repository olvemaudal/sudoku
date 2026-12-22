import { PUZZLES } from './puzzles.js';

export class SudokuGame {
  constructor(puzzle = PUZZLES[0].puzzle) {
    const valid = Array.isArray(puzzle)
      && puzzle.length === 81
      && puzzle.every((value) => Number.isInteger(value) && value >= 0 && value <= 9);

    if (!valid) {
      throw new TypeError('Puzzle must contain 81 digits from 0 to 9.');
    }

    this.puzzle = [...puzzle];
    this.values = [...puzzle];
    this.selectedIndex = this.values.findIndex((value) => value === 0);

    if (this.selectedIndex === -1) {
      this.selectedIndex = null;
    }
  }

  isGiven(index) {
    return this.puzzle[index] !== 0;
  }

  select(index) {
    if (!Number.isInteger(index) || index < 0 || index >= this.values.length || this.isGiven(index)) {
      return false;
    }

    this.selectedIndex = index;
    return true;
  }

  enter(digit) {
    if (this.selectedIndex === null || !Number.isInteger(digit) || digit < 1 || digit > 9) {
      return false;
    }

    this.values[this.selectedIndex] = digit;
    return true;
  }

  clear() {
    if (this.selectedIndex === null) {
      return false;
    }

    this.values[this.selectedIndex] = 0;
    return true;
  }
}
