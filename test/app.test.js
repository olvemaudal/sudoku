import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const appScript = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

test('the page is mobile-ready and loads versioned app assets', () => {
  assert.match(html, /name="viewport"/);
  assert.match(html, /href="styles\.css\?v=20251222-restart"/);
  assert.match(html, /type="module" src="app\.js\?v=20251222-restart"/);
});

test('the puzzle list and source appear above the board', () => {
  const listIndex = html.indexOf('id="puzzle-list"');
  const sourceIndex = html.indexOf('id="puzzle-source"');
  const boardIndex = html.indexOf('id="board"');

  assert.ok(listIndex >= 0);
  assert.ok(sourceIndex > listIndex);
  assert.ok(boardIndex > sourceIndex);
  assert.match(html, /id="puzzle-title"/);
});

test('the clock, status, and step controls appear above the board', () => {
  const clockIndex = html.indexOf('id="clock"');
  const statusIndex = html.indexOf('id="solve-status"');
  const stepsIndex = html.indexOf('id="steps-button"');
  const panelIndex = html.indexOf('id="step-panel"');
  const boardIndex = html.indexOf('id="board"');

  assert.ok(clockIndex > 0);
  assert.ok(statusIndex > clockIndex);
  assert.ok(stepsIndex > statusIndex);
  assert.ok(panelIndex > stepsIndex);
  assert.ok(boardIndex > panelIndex);
});

test('Replay starts at the beginning and Play advances at one second per step', () => {
  assert.match(appScript, /let game = games\.get\(activePuzzle\.id\);\ngame\.start\(\);/);
  assert.match(appScript, /new StepPlayer/);
  assert.match(appScript, /STEP_INTERVAL_MS = 1000/);
  assert.match(appScript, /deltaMs/);
  assert.match(appScript, /since previous digit/);
  assert.doesNotMatch(appScript, /ReplayPlayer|speed: 10|minimumFrameMs/);
  assert.match(html, /id="steps-button"[^>]*disabled>Replay<\/button>/);
  assert.doesNotMatch(html, /id="steps-button"[^>]*hidden/);
  assert.doesNotMatch(html, /step-live|Replay 10×/);

  const controls = [...html.matchAll(/<button id="step-(beginning|back|play|forward|end)"/g)]
    .map((match) => match[1]);
  assert.deepEqual(controls, ['beginning', 'back', 'play', 'forward', 'end']);
  assert.match(html, /id="step-detail"/);
});

test('the delta is inline with the clock instead of standalone', () => {
  const timeIndex = html.indexOf('class="time-display"');
  const clockIndex = html.indexOf('id="clock"');
  const deltaIndex = html.indexOf('id="step-delta"');
  const statusIndex = html.indexOf('id="solve-status"');

  assert.ok(timeIndex >= 0);
  assert.ok(clockIndex > timeIndex);
  assert.ok(deltaIndex > clockIndex);
  assert.ok(deltaIndex < statusIndex);
  assert.match(appScript, /stepDelta\.textContent/);
  assert.match(css, /\.time-display/);
  assert.match(css, /\.step-delta/);
});

test('the check button follows the keypad and wrong digits have red styling', () => {
  assert.ok(html.indexOf('id="check-button"') > html.indexOf('id="keypad"'));
  assert.match(html, /id="check-button"[^>]*disabled>Check<\/button>/);
  assert.match(appScript, /findWrongCells/);
  assert.match(css, /\.check-button/);
  assert.match(css, /\.cell\.wrong/);
  assert.match(css, /#ffcdd2/i);
});

test('restart is explicit and date switching keeps independent game state', () => {
  assert.match(html, /id="restart-button"[^>]*>Restart<\/button>/);
  assert.match(appScript, /const games = new Map/);
  assert.match(appScript, /game\.restart\(\);\n  wrongCells\.get\(activePuzzle\.id\)\.clear\(\);/);
  assert.match(appScript, /restartButton\.disabled = stepping;/);
  assert.match(css, /\.game-actions/);
  assert.match(css, /\.restart-button/);
});

test('the keypad contains digits one through nine and one clear action', () => {
  const digits = [...html.matchAll(/data-digit="([1-9])"/g)].map((match) => Number(match[1]));

  assert.deepEqual(digits, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.equal((html.match(/data-action="clear"/g) || []).length, 1);
});

test('the page omits candidate and undo controls', () => {
  assert.doesNotMatch(html, /candidate|undo/i);
});

test('the layout includes the puzzle list, game status, step controls, grid, and keypad', () => {
  assert.match(css, /\.puzzle-list/);
  assert.match(css, /grid-template-columns:\s*repeat\(4,/);
  assert.match(css, /\.game-meta/);
  assert.match(css, /\.steps-button/);
  assert.match(css, /\.step-panel/);
  assert.match(css, /\.step-detail/);
  assert.match(css, /grid-template-columns:\s*repeat\(5,/);
  assert.doesNotMatch(css, /\.replay-button/);
  assert.match(css, /\.board\.solved/);
  assert.match(css, /transition: background-color 80ms linear/);
  assert.match(css, /aspect-ratio:\s*1/);
  assert.match(css, /grid-template-columns:\s*repeat\(9,/);
  assert.match(css, /\.cell\.given/);
  assert.match(css, /\.cell\.selected/);
  assert.match(css, /#ffa500/i);
});
