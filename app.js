import { PUZZLES } from './puzzles.js?v=20251222-restart';
import { formatTime, SudokuGame } from './game.js?v=20251222-restart';
import { StepPlayer } from './steps.js?v=20251222-restart';

const STEP_INTERVAL_MS = 1000;
const board = document.querySelector('#board');
const keypad = document.querySelector('#keypad');
const keypadButtons = [...keypad.querySelectorAll('button')];
const puzzleTitle = document.querySelector('#puzzle-title');
const puzzleList = document.querySelector('#puzzle-list');
const puzzleSource = document.querySelector('#puzzle-source');
const clock = document.querySelector('#clock');
const stepDelta = document.querySelector('#step-delta');
const solveStatus = document.querySelector('#solve-status');
const stepsButton = document.querySelector('#steps-button');
const stepPanel = document.querySelector('#step-panel');
const stepBeginningButton = document.querySelector('#step-beginning');
const stepBackButton = document.querySelector('#step-back');
const stepPlayButton = document.querySelector('#step-play');
const stepForwardButton = document.querySelector('#step-forward');
const stepEndButton = document.querySelector('#step-end');
const stepDetail = document.querySelector('#step-detail');
const checkButton = document.querySelector('#check-button');
const restartButton = document.querySelector('#restart-button');
const games = new Map(PUZZLES.map((puzzle) => [puzzle.id, new SudokuGame(puzzle.puzzle)]));
const wrongCells = new Map(PUZZLES.map((puzzle) => [puzzle.id, new Set()]));
const puzzleButtons = new Map();
let activePuzzle = PUZZLES[0];
let game = games.get(activePuzzle.id);
game.start();
let stepPlayer = null;
let resumeAfterSteps = false;
let playInterval = null;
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
    if (stepPlayer) {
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
    if (stepPlayer) {
      return;
    }

    game.select(index);
    render();
  });

  row.append(cell);
  cells.push(cell);
}

keypad.addEventListener('click', (event) => {
  if (stepPlayer) {
    return;
  }

  const button = event.target.closest('button');

  if (!button || !keypad.contains(button)) {
    return;
  }

  if (button.dataset.digit) {
    if (game.enter(Number(button.dataset.digit))) {
      clearWrongMark();
    }
  } else if (button.dataset.action === 'clear') {
    if (game.clear()) {
      clearWrongMark();
    }
  }

  render();
});

document.addEventListener('keydown', (event) => {
  if (stepPlayer || game.solved) {
    return;
  }

  if (/^[1-9]$/.test(event.key)) {
    if (game.enter(Number(event.key))) {
      clearWrongMark();
    }

    render();
    return;
  }

  if (event.key === 'Backspace' || event.key === 'Delete' || event.key === '0') {
    event.preventDefault();

    if (game.clear()) {
      clearWrongMark();
    }

    render();
  }
});

stepsButton.addEventListener('click', () => {
  if (stepPlayer) {
    exitSteps();
  } else {
    enterSteps();
  }
});
stepBeginningButton.addEventListener('click', () => manualStep((player) => player.beginning()));
stepBackButton.addEventListener('click', () => manualStep((player) => player.back()));
stepPlayButton.addEventListener('click', togglePlayback);
stepForwardButton.addEventListener('click', () => manualStep((player) => player.forward()));
stepEndButton.addEventListener('click', () => manualStep((player) => player.end()));
checkButton.addEventListener('click', () => {
  if (stepPlayer || game.solved) {
    return;
  }

  wrongCells.set(activePuzzle.id, game.findWrongCells(activePuzzle.solution));
  render();
});
restartButton.addEventListener('click', () => {
  if (stepPlayer) {
    return;
  }

  game.restart();
  wrongCells.get(activePuzzle.id).clear();
  render();
});

function clearWrongMark() {
  wrongCells.get(activePuzzle.id).delete(game.selectedIndex);
}

function hasDigitEvents() {
  return game.events.some((event) => event.type === 'enter');
}

function stopPlayback() {
  if (playInterval !== null) {
    clearInterval(playInterval);
    playInterval = null;
  }
}

function manualStep(action) {
  if (!stepPlayer) {
    return;
  }

  stopPlayback();
  action(stepPlayer);
  render();
}

function togglePlayback() {
  if (!stepPlayer) {
    return;
  }

  if (playInterval !== null) {
    stopPlayback();
    render();
    return;
  }

  startPlayback();
}

function startPlayback() {
  if (!stepPlayer || playInterval !== null) {
    return;
  }

  if (stepPlayer.position >= stepPlayer.total) {
    stepPlayer.beginning();
  }

  playInterval = setInterval(() => {
    if (!stepPlayer) {
      stopPlayback();
      return;
    }

    if (!stepPlayer.forward()) {
      stopPlayback();
      render();
      return;
    }

    if (stepPlayer.position >= stepPlayer.total) {
      stopPlayback();
    }

    render();
  }, STEP_INTERVAL_MS);
  render();
}

function enterSteps() {
  if (stepPlayer || !hasDigitEvents()) {
    return;
  }

  stopPlayback();
  resumeAfterSteps = game.startedAt !== null && !game.solved;
  game.pause();
  const player = new StepPlayer(game);
  stepPlayer = player;
  game = player.game;
  render();
}

function exitSteps() {
  if (!stepPlayer) {
    return;
  }

  stopPlayback();
  game = stepPlayer.sourceGame;
  stepPlayer = null;

  if (resumeAfterSteps && !game.solved) {
    game.start();
  }

  resumeAfterSteps = false;
  render();
}

function updateClock() {
  const elapsed = stepPlayer ? stepPlayer.elapsedMs : game.getElapsedMs();
  clock.textContent = formatTime(elapsed);
  stepDelta.textContent = stepPlayer?.currentEvent ? ` (+${formatTime(stepPlayer.deltaMs)})` : '';
}

function renderStepDetail() {
  if (!stepPlayer) {
    stepDetail.textContent = '';
    return;
  }

  stepBeginningButton.disabled = stepPlayer.position === 0;
  stepBackButton.disabled = stepPlayer.position === 0;
  stepForwardButton.disabled = stepPlayer.position === stepPlayer.total;
  stepEndButton.disabled = stepPlayer.position === stepPlayer.total;
  stepPlayButton.disabled = stepPlayer.total === 0;
  stepPlayButton.textContent = playInterval === null ? 'Play' : 'Pause';
  const event = stepPlayer.currentEvent;

  if (!event) {
    stepDetail.textContent = 'Initial position';
    return;
  }

  const deltaLabel = stepPlayer.position === 1 ? 'since start' : 'since previous digit';
  stepDetail.textContent = `Digit ${event.digit} · ${deltaLabel}`;
}

function render() {
  const stepping = stepPlayer !== null;
  const inputDisabled = stepping || game.solved;
  const hasEntries = game.values.some((value, index) => !game.isGiven(index) && value !== 0);
  const activeWrongCells = wrongCells.get(activePuzzle.id);

  puzzleTitle.textContent = activePuzzle.title;
  puzzleSource.href = activePuzzle.source;
  puzzleSource.setAttribute('aria-label', `${activePuzzle.title} on SudokuPad`);
  board.setAttribute('aria-label', `Sudoku board for ${activePuzzle.title}`);
  board.classList.toggle('solved', !stepping && game.solved);
  solveStatus.textContent = stepping ? `Step ${stepPlayer.position} / ${stepPlayer.total}` : game.solved ? 'Solved' : '';
  solveStatus.classList.toggle('solved', !stepping && game.solved);
  stepsButton.textContent = stepping ? 'Live' : 'Replay';
  stepsButton.disabled = !stepping && !hasDigitEvents();
  stepPanel.hidden = !stepping;
  checkButton.disabled = stepping || game.solved || !hasEntries;
  restartButton.disabled = stepping;
  renderStepDetail();
  keypadButtons.forEach((button) => {
    button.disabled = inputDisabled;
  });

  puzzleButtons.forEach((button, id) => {
    const active = id === activePuzzle.id;
    button.disabled = stepping;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });

  cells.forEach((cell, index) => {
    const rowIndex = Math.floor(index / 9);
    const columnIndex = index % 9;
    const value = game.values[index];
    const given = game.isGiven(index);
    const selected = !game.solved && index === game.selectedIndex;
    const wrong = !stepping && !game.solved && activeWrongCells.has(index);
    const description = value === 0 ? 'empty' : `digit ${value}`;

    cell.textContent = value === 0 ? '' : String(value);
    cell.classList.toggle('given', given);
    cell.classList.toggle('selected', selected);
    cell.classList.toggle('wrong', wrong);
    cell.disabled = given || inputDisabled;
    cell.setAttribute('aria-selected', String(selected));
    cell.setAttribute(
      'aria-label',
      `Row ${rowIndex + 1}, column ${columnIndex + 1}, ${given ? 'given ' : ''}${description}${wrong ? ', wrong' : ''}`,
    );
  });

  updateClock();
}

render();
setInterval(updateClock, 250);
