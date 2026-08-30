export class QuizTimer {

    static DIFFICULTY_DURATIONS = Object.freeze({
        easy: 15,
        medium: 30,
        hard: 45
    });

    static DEFAULT_DURATION = 30;

    static getDurationByDifficulty(difficulty) {
        if (!difficulty) return QuizTimer.DEFAULT_DURATION;
        const normalized = difficulty.toString().toLowerCase().trim();
        return QuizTimer.DIFFICULTY_DURATIONS[normalized] || QuizTimer.DEFAULT_DURATION;
    }

    static formatTime(seconds) {
        const clamped = Math.max(0, Math.floor(seconds));
        const mins = Math.floor(clamped / 60);
        const secs = clamped % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    constructor({ duration = QuizTimer.DEFAULT_DURATION, onTick = null, onTimeUp = null } = {}) {
        this.totalDuration = duration;
        this.remainingSeconds = duration;
        this.intervalId = null;
        this.onTick = onTick;
        this.onTimeUp = onTimeUp;
        this.isRunning = false;
        this.isPaused = false;
    }

    start(duration = null) {
        this.cleanup();

        if (typeof duration === 'number' && duration > 0) {
            this.totalDuration = duration;
            this.remainingSeconds = duration;
        } else if (!this.isPaused) {
            this.remainingSeconds = this.totalDuration;
        }

        this.isRunning = true;
        this.isPaused = false;

        this._dispatchTick();

        this.intervalId = setInterval(() => {
            this._tick();
        }, 1000);
    }

    _tick() {
        if (!this.isRunning || this.isPaused) return;

        this.remainingSeconds--;
        this._dispatchTick();

        if (this.remainingSeconds <= 0) {
            this._handleTimeout();
        }
    }

    _dispatchTick() {
        if (typeof this.onTick === 'function') {
            this.onTick(this.remainingSeconds, this.totalDuration);
        }
    }

    _handleTimeout() {
        this.cleanup();
        if (typeof this.onTimeUp === 'function') {
            this.onTimeUp();
        }
    }

    pause() {
        if (!this.isRunning || this.isPaused) return;
        this.isPaused = true;
        this._clearInterval();
    }

    resume() {
        if (!this.isRunning || !this.isPaused) return;
        this.isPaused = false;
        this.intervalId = setInterval(() => {
            this._tick();
        }, 1000);
    }

    reset(newDuration = null) {
        this.cleanup();
        if (typeof newDuration === 'number' && newDuration > 0) {
            this.totalDuration = newDuration;
        }
        this.remainingSeconds = this.totalDuration;
        this.isPaused = false;
        this.isRunning = false;
        this._dispatchTick();
    }

    _clearInterval() {
        if (this.intervalId !== null) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    cleanup() {
        this._clearInterval();
        this.isRunning = false;
        this.isPaused = false;
    }

    getRemainingSeconds() {
        return this.remainingSeconds;
    }

    getTotalDuration() {
        return this.totalDuration;
    }
}
