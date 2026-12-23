# Sudoku handover

## Purpose and current state

This is a personal, portrait-first Sudoku trainer inspired by the New York Times Medium layout. It is a static HTML, CSS, and JavaScript app with no runtime packages or application build step.

- Live app: [**olvemaudal.com/sudoku**](https://olvemaudal.com/sudoku/)
- Source of truth: `main`
- Workflow: trunk-based development with direct commits to `main`; no pull requests
- Current puzzle set: four New York Times Medium puzzles from December 19–22, 2025, fetched through SudokuPad

## Using the app

1. Choose one of the four dates above the board.
2. Select an editable cell and enter a digit with the keypad or keyboard. The clock is already running.
3. Optionally press **Check** to highlight wrong user-entered digits in red.
4. Press **Replay** after at least one digit entry. Use **Beginning**, **Back**, **Play**, **Forward**, and **End** to review the solve. The main button becomes **Live** to return to the current game.
5. Complete the grid correctly to stop the clock, mark the board **Solved**, and lock further input.
6. Press **Restart** only when you want to clear the active puzzle and begin again with a fresh clock.

Switching dates preserves each puzzle’s entries, timer, event log, and check marks for the current page session. It does not reset the board; only **Restart** or a page reload does.

## Implemented behavior

### Puzzle play

- Four puzzles are shown newest first: December 22, 21, 20, and 19, 2025.
- Given cells are gray and locked. Editable cells are white, and the selected cell is orange.
- The keypad enters digits 1–9 and clears with `×`. Keyboard digits, Backspace, Delete, and 0 are also supported.
- Each date has an independent `SudokuGame` and wrong-cell set. Switching dates pauses the previous clock and resumes the selected puzzle without clearing its state.
- **Restart** restores the active puzzle’s original givens, selects its first editable cell, clears its entries, events, solved state, and check marks, and immediately starts a fresh clock. Other dates are unchanged. Restart is disabled during step review.
- There are no candidate numbers, candidate mode, hints, or undo.

### Timing and event recording

- The active puzzle’s timer starts during page initialization and when another puzzle is opened.
- The timer pauses while another puzzle is active or during step review.
- `SudokuGame` records selections, entries, clears, and the final solved event in memory.
- Each event contains `{ type, cellIndex, digit, time }`, where `time` is elapsed active time in milliseconds.

### Solve validation

- When the grid becomes full, rows, columns, and boxes are validated.
- A valid solve stops the clock, turns the border green, shows **Solved**, and locks input.
- An incorrect full grid receives no automatic error marking and the clock continues.
- Editing a full grid validates it again.

### Step review

- **Replay** works for both in-progress and solved games after the first digit entry and starts at the initial position.
- `StepPlayer` copies the event log and reconstructs each digit position in a separate game, preserving the source state.
- Only digit-entry events count as steps. Selections, clears, and the solved marker are not separate steps; earlier selections and clears are applied when reconstructing each digit position.
- **Beginning** and **End** jump to the bounds. **Back** and **Forward** move one digit at a time and disable at the bounds.
- **Play/Pause** advances automatically every 1000 ms. Play at the end restarts from the beginning. Manual navigation pauses automatic playback.
- The clock shows the selected digit’s absolute elapsed time, with the delta displayed inline beside it as `(+mm:ss)`. The first delta is measured from start; later deltas are measured from the previous digit.
- The detail line identifies the current digit and whether its delta is measured from start or the previous digit.
- The source timer pauses during step review and resumes afterward if it was running.
- The main button becomes **Live**, restoring the current board, including any actions later than the displayed digit position.

### Manual checking

- **Check** compares only user-entered digits with the embedded solution string.
- Wrong entries receive a red background, red digit color, and a red inset outline.
- Givens and empty cells are ignored.
- Editing a marked cell clears its mark until the next check; other marks remain.
- Check marks are hidden during step review and restored afterward.

## Project structure

| File | Responsibility |
| --- | --- |
| `index.html` | Page layout, puzzle picker, inline clock/delta, status, Replay/Live button, five step controls, board, keypad, Check, and Restart |
| `styles.css` | Portrait layout, grid, colors, selected/solved/wrong states, inline delta, and control styling |
| `puzzles.js` | Puzzle metadata, givens, solution strings, and SudokuPad source links |
| `game.js` | Game state, timer, event log, input rules, explicit restart, solve validation, and wrong-digit detection |
| `steps.js` | Digit-position reconstruction, Beginning/End/Back/Forward navigation, and absolute/delta timing |
| `app.js` | DOM rendering, non-destructive puzzle switching, input wiring, timer display, Check, Restart, step review, and 1-second Play integration |
| `test/` | Node.js tests for game logic, step navigation, puzzle data, and static controls |
| `README.md` | Short usage and feature overview |
| `handover.md` | This document |

## State model

- `PUZZLES` contains `id`, `date`, `label`, `title`, `source`, `puzzle`, and `solution` for each date.
- `puzzle` is an 81-number array with `0` for empty cells.
- `solution` is an 81-digit string used only by **Check**.
- `SudokuGame` keeps the original givens, current values, selected cell, elapsed time, running state, solved state, and events.
- `StepPlayer` keeps the source game, a copied event log, digit-event indices, the current step index, and a separate reconstructed game. Its initial index is `0`.
- `app.js` keeps one game and one wrong-cell set per puzzle in maps, plus the active puzzle, optional step player, resume flag, and optional Play interval.
- Event logs, timers, entries, step positions, and check marks are not persisted outside the page session.

## Local verification

Run the test suite:

```sh
npm test
```

At handover, all **30 tests** pass. They cover puzzle uniqueness, embedded solutions, input rules, independent puzzle state, explicit restart, timers, event recording, correct and incorrect full grids, wrong-digit detection, Beginning/End/Back/Forward reconstruction, timing deltas, trailing clears, the 1-second Play interval, inline delta placement, and static controls.

Additional checks used during development:

```sh
node --check app.js
node --check game.js
node --check steps.js
node --check puzzles.js
git diff --check
```

A loopback static-server smoke test is also used to verify that the HTML, CSS, and JavaScript modules return HTTP 200. Manual visual interaction testing is still recommended.

## Deployment

- GitHub Pages uses the legacy **Deploy from a branch** source with `main` and `/ (root)`.
- The custom domain is `olvemaudal.com`; GitHub supplies the project path `/sudoku/`.
- DNS already points to GitHub Pages, so routine app updates do not require DNS changes.
- Pushing to `main` triggers Pages deployment.
- Asset URLs currently use `?v=20251222-restart`. Bump this version for future asset changes because GitHub Pages responses use a 10-minute cache lifetime.
- The HTML itself can still be cached; a hard refresh may be needed immediately after a deployment.
- During an earlier verification, the Pages build-history API lagged behind the live deployment. The remote commit and live versioned assets were verified directly.

## Known limitations

- Progress, timers, event logs, step positions, and check marks are session-only and reset on reload.
- Only four hardcoded puzzles are included; new dates are not fetched automatically.
- Solution strings are embedded for **Check** and are visible in the client source.
- Step review starts at the beginning. Later clears are not separate steps; use **End** for the latest digit position or **Live** for the current board.
- There is no backend, account system, synchronization, or sharing.
- Visual behavior has not been exercised with graphical browser automation in the sandbox.

## Possible next steps

- Persist games and event logs with `localStorage`.
- Add more puzzles or automatic date-based puzzle loading.
- Add a pre-recorded demonstration solve for quick step-review testing.
- Add bookmarks or export for recorded solves.
- Add browser-based interaction and visual regression tests.
