// Progress feedback for the thumbnail scripts: a bar that redraws in place
// with a countdown, one-line steps ("Finding the video stream... done"), and
// log lines that print above the bar instead of through it. Off a terminal
// (piped to a file), nothing redraws: bars print a start and an end line.

import { rmSync } from 'fs';

const CLEAR_LINE = '\r\x1b[2K';

export function formatBar(done, total, width = 20) {
    const filled = total > 0 ? Math.round((done / total) * width) : width;
    return '█'.repeat(filled) + '░'.repeat(width - filled);
}

/** Seconds left, from the average time per item so far; null before the first. */
export function etaSeconds(done, total, elapsedMs) {
    if (done === 0) return null;
    return Math.round(((elapsedMs / done) * (total - done)) / 1000);
}

export function formatEta(seconds) {
    if (seconds === null || seconds < 1) return '';
    if (seconds < 90) return `~${seconds} s left`;
    return `~${Math.round(seconds / 60)} min left`;
}

/**
 * @param {{ stream?: { write(s: string): void, isTTY?: boolean, columns?: number },
 *   now?: () => number }} [options]
 */
export function createProgress({ stream = process.stdout, now = Date.now } = {}) {
    const tty = Boolean(stream.isTTY);
    let active = null; // the bar being drawn, on a terminal

    function line(bar, withEta) {
        const parts = [bar.label, formatBar(bar.done, bar.total), `${bar.done}/${bar.total}`];
        if (bar.detail) parts.push(bar.detail);
        if (withEta) parts.push(formatEta(etaSeconds(bar.done, bar.total, now() - bar.start)));
        const text = parts.filter(Boolean).join('  ');
        const width = (stream.columns || 100) - 1;
        return text.length > width ? text.slice(0, width) : text;
    }

    function draw(withEta = true) {
        if (active) stream.write(CLEAR_LINE + line(active, withEta));
    }

    return {
        /** A counted bar: call tick() as each item finishes, then done(). */
        bar(label, total) {
            const bar = { label, total, done: 0, detail: '', start: now() };
            if (tty) {
                active = bar;
                draw();
            } else {
                stream.write(`${label}: 0/${total}\n`);
            }
            return {
                /** Names the item now being worked on; doesn't count it. */
                show(detail) {
                    bar.detail = detail;
                    if (tty && active === bar) draw();
                },
                tick(detail = '') {
                    bar.done = Math.min(bar.done + 1, bar.total);
                    bar.detail = detail;
                    if (tty && active === bar) draw();
                },
                done() {
                    if (tty) {
                        if (active === bar) {
                            bar.detail = '';
                            draw(false);
                            stream.write('\n');
                            active = null;
                        }
                    } else {
                        stream.write(`${label}: ${bar.done}/${bar.total}\n`);
                    }
                },
            };
        },

        /** "text... " now, and the result when done: "text... done". */
        step(text) {
            stream.write(`${text}... `);
            return {
                done(suffix = 'done') {
                    stream.write(`${suffix}\n`);
                },
            };
        },

        /** A message; on a terminal it goes above the bar being drawn. */
        log(message) {
            if (tty && active) {
                stream.write(`${CLEAR_LINE}${message}\n`);
                draw();
            } else {
                stream.write(`${message}\n`);
            }
        },
    };
}

/** For callers that want no progress output (tests, quiet runs). */
export const quietProgress = {
    bar: () => ({ show() {}, tick() {}, done() {} }),
    step: () => ({ done() {} }),
    log() {},
};

/**
 * On Ctrl-C: stop running grabs (through the controller's signal), delete the
 * temp folder and exit. Without this, ffmpeg kept downloading after a cancel.
 * @returns {() => void} call to remove the handler.
 */
export function cleanUpOnCancel({ tempDir, controller }) {
    const handler = () => {
        controller.abort();
        rmSync(tempDir, { recursive: true, force: true });
        process.stdout.write('\nCancelled.\n');
        process.exit(130);
    };
    process.on('SIGINT', handler);
    return () => process.off('SIGINT', handler);
}
