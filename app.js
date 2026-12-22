import { PUZZLE, SudokuGame } from './game.js';

const board = document.querySelector('#board');
const keypad = document.querySelector('#keypad');
const game = new SudokuGame(PUZZLE);
const cells = [];
let row;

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
    game.select(index);
    render();
  });

  row.append(cell);
  cells.push(cell);
}

keypad.addEventListener('click', (event) => {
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

function render() {
  cells.forEach((cell, index) => {
    const rowIndex = Math.floor(index / 9);
    const columnIndex = index % 9;
    const value = game.values[index];
    const given = game.isGiven(index);
    const selected = index === game.selectedIndex;
    const description = value === 0 ? 'empty' : `digit ${value}`;

    cell.textContent = value === 0 ? '' : String(value);
    cell.classList.toggle('given', given);
    cell.classList.toggle('selected', selected);
    cell.disabled = given;
    cell.setAttribute('aria-selected', String(selected));
    cell.setAttribute(
      'aria-label',
      `Row ${rowIndex + 1}, column ${columnIndex + 1}, ${given ? 'given ' : ''}${description}`,
    );
  });
}

render();
