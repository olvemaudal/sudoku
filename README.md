# Sudoku
A very simple and personal sudoku app with some special features.

A mobile-first Sudoku trainer with four New York Times Medium puzzles from December 19–22, 2025. The date list above the grid switches puzzles and preserves entries while switching during the session. Given cells are locked, the selected cell is orange, and the keypad enters or clears digits. It intentionally has no candidate numbers, hints, undo, or automatic error marking.

Only the fetched given digits are embedded; SudokuPad’s solutions and hint data are not included.

## Solve recording and replay

- The active puzzle’s clock starts when the page loads and when another puzzle is opened. It pauses while another puzzle is active or during replay.
- Cell selections, digit entries, and clears are recorded in memory with the action, cell, digit, and elapsed time.
- When the grid becomes full, its rows, columns, and boxes are validated. A valid solve locks input, stops the clock, and marks the puzzle as solved. An incorrect full grid receives no error marking and the clock continues; editing a full grid checks it again.
- **Replay 10×** is available after the first recorded action, whether the puzzle is solved or still in progress. It animates the actions at ten times the recorded speed, then restores the current board and resumes the clock if it was running. **Stop replay** cancels playback.
- Event logs and replay state are session-only and reset when the page is reloaded.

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
