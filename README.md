# Sudoku
A very simple and personal sudoku app with some special features.

A mobile-first Sudoku trainer with one fixed puzzle and basic number entry. Given cells are locked, the selected cell is orange, and the keypad enters or clears digits. It intentionally has no candidate numbers, hints, undo, or automatic checking.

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
