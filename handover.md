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
4. Press **Replay 10×** after at least one recorded action to animate progress so far. **Stop replay** cancels playback.
5. Complete the grid correctly to stop the clock, mark the board **Solved**, and lock further input.

Switching dates preserves each puzzle’s entries, timer, event log, and check marks for the current page session.

## Implemented behavior

### Puzzle play

- Four puzzles are shown newest first: December 22, 21, 20, and 19, 2025.
- Given cells are gray and locked. Editable cells are white, and the selected cell is orange.
- The keypad enters digits 1–9 and clears with `×`. Keyboard digits, Backspace, Delete, and 0 are also supported.
- There are no candidate numbers, candidate mode, hints, or undo.

### Timing and event recording

- The active puzzle’s timer starts during page initialization and when another puzzle is opened.
- The timer pauses while another puzzle is active or during replay.
- `SudokuGame` records selections, entries, clears, and the final solved event in memory.
- Each event contains `{ type, cellIndex, digit, time }`, where `time` is elapsed active time in milliseconds.

### Solve validation

- When the grid becomes full, rows, columns, and boxes are validated.
- A valid solve stops the clock, turns the border green, shows **Solved**, and locks input.
- An incorrect full grid receives no automatic error marking and the clock continues.
- Editing a full grid validates it again.

### Replay

- **Replay 10×** works for both in-progress and solved games after the first recorded action.
- `ReplayPlayer` copies the current event log and applies it to a separate game, preserving the source state.
- Playback uses 10× timing with an 80 ms minimum frame interval so rapid actions remain visible.
- Initial and trailing idle time are preserved.
- The source timer pauses during playback and resumes afterward if it was running.
- **Stop replay** cancels pending playback and restores the current board.

### Manual checking

- **Check** compares only user-entered digits with the embedded solution string.
- Wrong entries receive a red background, red digit color, and a red inset outline.
- Givens and empty cells are ignored.
- Editing a marked cell clears its mark until the next check; other marks remain.
- Check marks are hidden during replay and restored afterward.

## Project structure

| File | Responsibility |
| --- | --- |
| `index.html` | Page layout, puzzle picker, clock, status, replay control, board, keypad, and Check button |
| `styles.css` | Portrait layout, grid, colors, selected/solved/wrong states, and control styling |
| `puzzles.js` | Puzzle metadata, givens, solution strings, and SudokuPad source links |
| `game.js` | Game state, timer, event log, input rules, solve validation, and wrong-digit detection |
| `replay.js` | Timed replay scheduling, speed control, minimum frame timing, and cancellation |
| `app.js` | DOM rendering, puzzle switching, input wiring, timer display, Check, and replay integration |
| `test/` | Node.js tests for game logic, replay timing, puzzle data, and static controls |
| `README.md` | Short usage and feature overview |
| `handover.md` | This document |

## State model

- `PUZZLES` contains `id`, `date`, `label`, `title`, `source`, `puzzle`, and `solution` for each date.
- `puzzle` is an 81-number array with `0` for empty cells.
- `solution` is an 81-digit string used only by **Check**.
- `SudokuGame` keeps the original givens, current values, selected cell, elapsed time, running state, solved state, and events.
- `app.js` keeps one game and one wrong-cell set per puzzle in maps, plus the active puzzle and optional replay player.
- Event logs, timers, entries, and check marks are not persisted outside the page session.

## Local verification

Run the test suite:

```sh
npm test
```

At handover, all **30 tests** pass. They cover puzzle uniqueness, embedded solutions, input rules, timers, event recording, correct and incorrect full grids, wrong-digit detection, replay timing, minimum frame spacing, cancellation, and static controls.

Additional checks used during development:

```sh
node --check app.js
node --check game.js
node --check replay.js
node --check puzzles.js
git diff --check
```

A loopback static-server smoke test is also used to verify that the HTML, CSS, and JavaScript modules return HTTP 200. No graphical browser automation is available in the development sandbox, so manual visual interaction testing is still recommended.

## Deployment

- GitHub Pages uses the legacy **Deploy from a branch** source with `main` and `/ (root)`.
- The custom domain is `olvemaudal.com`; GitHub supplies the project path `/sudoku/`.
- DNS already points to GitHub Pages, so routine app updates do not require DNS changes.
- Pushing to `main` triggers Pages deployment.
- Asset URLs currently use `?v=20251222-check`. Bump this version for future asset changes because GitHub Pages responses use a 10-minute cache lifetime.
- The HTML itself can still be cached; a hard refresh may be needed immediately after a deployment.
- During the last verification, the Pages build-history API lagged behind the live deployment. The remote commit and live versioned assets were verified directly.

## Known limitations

- Progress, timers, event logs, and check marks are session-only and reset on reload.
- Only four hardcoded puzzles are included; new dates are not fetched automatically.
- Solution strings are embedded for **Check** and are visible in the client source.
- Very rapid action bursts are slowed by the 80 ms minimum frame interval so they remain visible; those bursts are not strictly 10×.
- There is no backend, account system, synchronization, or sharing.
- Visual behavior has not been exercised with graphical browser automation in the sandbox.

## Possible next steps

- Persist games and event logs with `localStorage`.
- Add more puzzles or automatic date-based puzzle loading.
- Add a pre-recorded demonstration solve for quick replay testing.
- Make replay speed adjustable.
- Add browser-based interaction and visual regression tests.
