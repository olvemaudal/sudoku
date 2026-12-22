import { SudokuGame } from './game.js?v=20251222-check';

export class ReplayPlayer {
  constructor(game, options = {}) {
    const {
      now = () => Date.now(),
      schedule = (callback, delay) => setTimeout(callback, delay),
      cancel = (id) => clearTimeout(id),
      speed = 1,
      minimumFrameMs = 0,
      onEvent = () => {},
      onFinish = () => {},
    } = options;

    if (!Number.isFinite(speed) || speed <= 0) {
      throw new TypeError('Speed must be a positive number.');
    }

    if (!Number.isFinite(minimumFrameMs) || minimumFrameMs < 0) {
      throw new TypeError('Minimum frame time must be a non-negative number.');
    }

    this.sourceGame = game;
    this.game = new SudokuGame(game.puzzle);
    this.game.selectedIndex = null;
    this.events = game.events.map((event) => ({ ...event }));
    this.duration = Math.max(0, game.getElapsedMs());
    this.now = now;
    this.schedule = schedule;
    this.cancel = cancel;
    this.speed = speed;
    this.minimumFrameMs = minimumFrameMs;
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
      const remaining = this.duration / this.speed - (this.now() - this.startedAt);

      if (remaining > 0) {
        this.timeoutId = this.schedule(() => {
          this.timeoutId = null;
          this.finish();
        }, remaining);
      } else {
        this.finish();
      }

      return;
    }

    const event = this.events[this.index];
    const targetTime = event.time / this.speed;
    const elapsed = this.now() - this.startedAt;
    const delay = Math.max(this.minimumFrameMs, targetTime - elapsed, 0);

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

    return Math.min(this.duration, Math.max(0, (this.now() - this.startedAt) * this.speed));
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
