export const PUZZLE = Object.freeze([
  0, 0, 0, 2, 6, 0, 7, 0, 1,
  6, 8, 0, 0, 7, 0, 0, 9, 0,
  1, 9, 0, 0, 0, 4, 5, 0, 0,
  8, 2, 0, 1, 0, 0, 0, 4, 0,
  0, 0, 4, 6, 0, 2, 9, 0, 0,
  0, 5, 0, 0, 0, 3, 0, 2, 8,
  0, 0, 9, 3, 0, 0, 0, 7, 4,
  0, 4, 0, 0, 5, 0, 0, 3, 6,
  7, 0, 3, 0, 1, 8, 0, 0, 0,
]);

export class SudokuGame {
  constructor(puzzle = PUZZLE) {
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
