# Sudoku

A personal, mobile-first Sudoku trainer inspired by the New York Times Medium layout.

## Current features

- Four embedded New York Times Medium puzzles from December 19–22, 2025, with a newest-first date selector.
- Basic 9×9 play with locked givens, an orange selected cell, a digit keypad, and clear. No candidate numbers, hints, undo, or automatic wrong-digit highlighting.
- A per-puzzle clock that starts on page load or when a puzzle is opened, and pauses during puzzle switches and step review.
- Session recording of selections, entries, and clears with the action, cell, digit, and elapsed time.
- Full-grid validation: a valid solve stops the clock, marks the board **Solved**, and locks input. An incorrect full grid receives no automatic error marking.
- **Replay** starts at the beginning and provides **Beginning**, **Back**, **Play**, **Forward**, and **End** controls.
- **Play/Pause** advances one digit per second; pressing Play at the end restarts from the beginning. Manual navigation pauses automatic playback.
- The clock shows each digit’s absolute time, with the delta since the previous digit displayed inline beside it. The first delta is measured from start.
- The main button becomes **Live** during review to restore the current board and resume the clock if it was running.
- **Check** to compare entered digits with the embedded solutions and highlight wrong entries in red. Givens and empty cells are ignored.
- Switching dates preserves each puzzle’s board, clock, event log, and check marks. **Restart** explicitly resets only the active puzzle and starts a fresh clock.

Selections and clears are used to reconstruct each digit position but are not separate steps. Progress, event logs, step position, and check marks are session-only and reset when the page is reloaded.

## Run locally

The app is static HTML, CSS, and JavaScript with no runtime packages or build step. Serve this directory with a static web server:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000`.

## Test

```sh
npm test
```

The tests use Node.js built-ins; no package installation is required.

## Deployment

The app is published with GitHub Pages from `main` at `/` and is available at [**olvemaudal.com/sudoku**](https://olvemaudal.com/sudoku/).

Asset URLs currently use `?v=20251222-restart`. Bump the version when changing assets to avoid browser cache issues.

## Puzzle sources

Puzzles and solutions by New York Times, via SudokuPad. SudokuPad’s hint data is not included.

- [December 22, 2025 Medium](https://sudokupad.com/nyt/20251222medium)
- [December 21, 2025 Medium](https://sudokupad.com/nyt/20251221medium)
- [December 20, 2025 Medium](https://sudokupad.com/nyt/20251220medium)
- [December 19, 2025 Medium](https://sudokupad.com/nyt/20251219medium)

## Handover

See [`handover.md`](handover.md) for the architecture, state model, verification notes, deployment details, known limitations, and possible next steps.
