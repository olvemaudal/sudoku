import { PUZZLES } from './puzzles.js';
import { formatTime, SudokuGame } from './game.js';
import { ReplayPlayer } from './replay.js';

const board = document.querySelector('#board');
const keypad = document.querySelector('#keypad');
const keypadButtons = [...keypad.querySelectorAll('button')];
const puzzleTitle = document.querySelector('#puzzle-title');
const puzzleList = document.querySelector('#puzzle-list');
const puzzleSource = document.querySelector('#puzzle-source');
const clock = document.querySelector('#clock');
const solveStatus = document.querySelector('#solve-status');
const replayButton = document.querySelector('#replay-button');
const games = new Map(PUZZLES.map((puzzle) => [puzzle.id, new SudokuGame(puzzle.puzzle)]));
const puzzleButtons = new Map();
let activePuzzle = PUZZLES[0];
let game = games.get(activePuzzle.id);
game.start();
let replay = null;
const cells = [];
let row;

for (const puzzle of PUZZLES) {
  const item = document.createElement('li');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'puzzle-option';
  button.textContent = puzzle.label;
  button.title = puzzle.title;
  button.dataset.puzzleId = puzzle.id;
  button.addEventListener('click', () => {
    if (replay) {
      return;
    }

    game.pause();
    activePuzzle = puzzle;
    game = games.get(puzzle.id);
    game.start();
    render();
  });
  item.append(button);
  puzzleList.append(item);
  puzzleButtons.set(puzzle.id, button);
}

for (let index = 0; index < 81; index += 1) {
  const rowIndex = Math.floor(index / 9);
  const columnIndex = index % 9;

  if (columnIndex === 0) {
    row = document.createElement('div');
    row.className = 'board-row';
    row.setAttribute('role', 'row');
    board.append(row);
  }

  const cell = document.createElement('button');
  cell.type = 'button';
  cell.className = 'cell';
  cell.dataset.index = String(index);
  cell.setAttribute('role', 'gridcell');

  if (columnIndex === 2 || columnIndex === 5) {
    cell.classList.add('box-right');
  }

  if (rowIndex === 2 || rowIndex === 5) {
    cell.classList.add('box-bottom');
  }

  cell.addEventListener('click', () => {
    if (replay) {
      return;
    }

    game.select(index);
    render();
  });

  row.append(cell);
  cells.push(cell);
}

keypad.addEventListener('click', (event) => {
  if (replay) {
    return;
  }

  const button = event.target.closest('button');

  if (!button || !keypad.contains(button)) {
    return;
  }

  if (button.dataset.digit) {
    game.enter(Number(button.dataset.digit));
  } else if (button.dataset.action === 'clear') {
    game.clear();
  }

  render();
});

document.addEventListener('keydown', (event) => {
  if (replay || game.solved) {
    return;
  }

  if (/^[1-9]$/.test(event.key)) {
    game.enter(Number(event.key));
    render();
    return;
  }

  if (event.key === 'Backspace' || event.key === 'Delete' || event.key === '0') {
    event.preventDefault();
    game.clear();
    render();
  }
});

replayButton.addEventListener('click', toggleReplay);

function toggleReplay() {
  if (replay) {
    replay.stop();
    return;
  }

  if (game.events.length === 0) {
    return;
  }

  const resumeAfterReplay = game.startedAt !== null && !game.solved;
  game.pause();
  const player = new ReplayPlayer(game, {
    speed: 10,
    onEvent: () => render(),
    onFinish: (sourceGame) => {
      game = sourceGame;
      replay = null;

      if (resumeAfterReplay && !game.solved) {
        game.start();
      }

      render();
    },
  });

  replay = player;
  game = player.game;
  render();
  player.start();
}

function updateClock() {
  const elapsed = replay ? replay.getElapsedMs() : game.getElapsedMs();
  clock.textContent = formatTime(elapsed);
}

function render() {
  const inputDisabled = replay !== null || game.solved;

  puzzleTitle.textContent = activePuzzle.title;
  puzzleSource.href = activePuzzle.source;
  puzzleSource.setAttribute('aria-label', `${activePuzzle.title} on SudokuPad`);
  board.setAttribute('aria-label', `Sudoku board for ${activePuzzle.title}`);
  board.classList.toggle('solved', replay === null && game.solved);
  solveStatus.textContent = replay ? 'Replaying 10×' : game.solved ? 'Solved' : '';
  solveStatus.classList.toggle('solved', replay === null && game.solved);
  replayButton.disabled = replay === null && game.events.length === 0;
  replayButton.textContent = replay ? 'Stop replay' : 'Replay 10×';
  keypadButtons.forEach((button) => {
    button.disabled = inputDisabled;
  });

  puzzleButtons.forEach((button, id) => {
    const active = id === activePuzzle.id;
    button.disabled = replay !== null;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });

  cells.forEach((cell, index) => {
    const rowIndex = Math.floor(index / 9);
    const columnIndex = index % 9;
    const value = game.values[index];
    const given = game.isGiven(index);
    const selected = !game.solved && index === game.selectedIndex;
    const description = value === 0 ? 'empty' : `digit ${value}`;

    cell.textContent = value === 0 ? '' : String(value);
    cell.classList.toggle('given', given);
    cell.classList.toggle('selected', selected);
    cell.disabled = given || inputDisabled;
    cell.setAttribute('aria-selected', String(selected));
    cell.setAttribute(
      'aria-label',
      `Row ${rowIndex + 1}, column ${columnIndex + 1}, ${given ? 'given ' : ''}${description}`,
    );
  });

  updateClock();
}

render();
setInterval(updateClock, 250);
