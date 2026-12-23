import { SudokuGame } from './game.js?v=20251222-step-controls';

export class StepPlayer {
  constructor(game) {
    this.sourceGame = game;
    this.events = game.events.map((event) => ({ ...event }));
    this.stepIndices = this.events
      .map((event, index) => event.type === 'enter' ? index : -1)
      .filter((index) => index >= 0);
    this.game = new SudokuGame(game.puzzle);
    this.index = 0;
    this.rebuild();
  }

  get position() {
    return this.index;
  }

  get total() {
    return this.stepIndices.length;
  }

  get currentEvent() {
    return this.index === 0 ? null : this.events[this.stepIndices[this.index - 1]];
  }

  get elapsedMs() {
    return this.currentEvent ? this.currentEvent.time : 0;
  }

  get deltaMs() {
    if (this.index === 0) {
      return 0;
    }

    const previousTime = this.index === 1 ? 0 : this.events[this.stepIndices[this.index - 2]].time;
    return Math.max(0, this.currentEvent.time - previousTime);
  }

  beginning() {
    if (this.index === 0) {
      return false;
    }

    this.index = 0;
    this.rebuild();
    return true;
  }

  end() {
    if (this.index >= this.total) {
      return false;
    }

    this.index = this.total;
    this.rebuild();
    return true;
  }

  back() {
    if (this.index === 0) {
      return false;
    }

    this.index -= 1;
    this.rebuild();
    return true;
  }

  forward() {
    if (this.index >= this.total) {
      return false;
    }

    this.index += 1;
    this.rebuild();
    return true;
  }

  rebuild() {
    this.game.values = [...this.game.puzzle];
    this.game.selectedIndex = null;
    this.game.solved = false;

    if (this.index === 0) {
      return;
    }

    const targetIndex = this.stepIndices[this.index - 1];

    for (let index = 0; index <= targetIndex; index += 1) {
      this.game.applyReplayEvent(this.events[index]);
    }
  }
}
