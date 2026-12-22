import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');

test('the page is mobile-ready and loads the app', () => {
  assert.match(html, /name="viewport"/);
  assert.match(html, /href="styles\.css"/);
  assert.match(html, /type="module" src="app\.js"/);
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

test('the keypad contains digits one through nine and one clear action', () => {
  const digits = [...html.matchAll(/data-digit="([1-9])"/g)].map((match) => Number(match[1]));

  assert.deepEqual(digits, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.equal((html.match(/data-action="clear"/g) || []).length, 1);
});

test('the page omits candidate and undo controls', () => {
  assert.doesNotMatch(html, /candidate|undo/i);
});

test('the layout includes the puzzle list, square grid, keypad, and selection styling', () => {
  assert.match(css, /\.puzzle-list/);
  assert.match(css, /grid-template-columns:\s*repeat\(4,/);
  assert.match(css, /aspect-ratio:\s*1/);
  assert.match(css, /grid-template-columns:\s*repeat\(9,/);
  assert.match(css, /grid-template-columns:\s*repeat\(5,/);
  assert.match(css, /\.cell\.given/);
  assert.match(css, /\.cell\.selected/);
  assert.match(css, /#ffa500/i);
});
