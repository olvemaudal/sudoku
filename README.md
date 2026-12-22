# Sudoku
A very simple and personal sudoku app with some special features.

A mobile-first Sudoku trainer with four New York Times Medium puzzles from December 19–22, 2025. The date list above the grid switches puzzles and preserves entries while switching during the session. Given cells are locked, the selected cell is orange, and the keypad enters or clears digits. It intentionally has no candidate numbers, hints, undo, or automatic checking.

Only the fetched given digits are embedded; SudokuPad’s solutions and hint data are not included.

## Puzzle sources

Puzzles by New York Times, via SudokuPad:

- [December 22, 2025 Medium](https://sudokupad.com/nyt/20251222medium)
- [December 21, 2025 Medium](https://sudokupad.com/nyt/20251221medium)
- [December 20, 2025 Medium](https://sudokupad.com/nyt/20251220medium)
- [December 19, 2025 Medium](https://sudokupad.com/nyt/20251219medium)

## Run

Serve this directory with a static web server. For example:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000`.

## Test

```sh
npm test
```
