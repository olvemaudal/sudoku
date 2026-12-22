import { SudokuGame } from './game.js';

export class ReplayPlayer {
  constructor(game, options = {}) {
    const {
      now = Date.now,
      schedule = setTimeout,
      cancel = clearTimeout,
      onEvent = () => {},
      onFinish = () => {},
    } = options;

    this.sourceGame = game;
    this.game = new SudokuGame(game.puzzle);
    this.game.selectedIndex = null;
    this.events = game.events.map((event) => ({ ...event }));
    this.firstTime = this.events.length > 0 ? this.events[0].time : 0;
    this.duration = Math.max(0, game.getElapsedMs() - this.firstTime);
    this.now = now;
    this.schedule = schedule;
    this.cancel = cancel;
    this.onEvent = onEvent;
    this.onFinish = onFinish;
    this.startedAt = null;
    this.timeoutId = null;
    this.index = 0;
    this.finished = false;
  }

  start() {
    if (this.startedAt !== null || this.finished) {
      return;
    }

    this.startedAt = this.now();
    this.scheduleNext();
  }

  scheduleNext() {
    if (this.finished) {
      return;
    }

    if (this.index >= this.events.length) {
      this.finish();
      return;
    }

    const event = this.events[this.index];
    const targetTime = event.time - this.firstTime;
    const elapsed = this.now() - this.startedAt;
    const delay = Math.max(0, targetTime - elapsed);

    this.timeoutId = this.schedule(() => {
      this.timeoutId = null;

      if (this.finished) {
        return;
      }

      this.game.applyReplayEvent(event);
      this.index += 1;
      this.onEvent(event);
      this.scheduleNext();
    }, delay);
  }

  getElapsedMs() {
    if (this.startedAt === null) {
      return 0;
    }

    if (this.finished) {
      return this.duration;
    }

    return Math.min(this.duration, Math.max(0, this.now() - this.startedAt));
  }

  finish() {
    if (this.finished) {
      return;
    }

    this.finished = true;

    if (this.timeoutId !== null) {
      this.cancel(this.timeoutId);
      this.timeoutId = null;
    }

    this.onFinish(this.sourceGame);
  }

  stop() {
    this.finish();
  }
}
