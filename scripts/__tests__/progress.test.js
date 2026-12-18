// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { formatBar, formatEta, etaSeconds, createProgress } from '../lib/progress.mjs';

// A stand-in for process.stdout that records what was written.
function fakeStream(isTTY) {
    const writes = [];
    return {
        isTTY,
        columns: 100,
        writes,
        write: (s) => writes.push(s),
        text: () => writes.join(''),
    };
}

describe('formatBar', () => {
    it('fills in proportion to progress', () => {
        expect(formatBar(5, 10, 10)).toBe('█████░░░░░');
        expect(formatBar(0, 12, 4)).toBe('░░░░');
        expect(formatBar(12, 12, 4)).toBe('████');
    });
    it('copes with a total of zero', () => {
        expect(formatBar(0, 0, 4)).toBe('████');
    });
});

describe('etaSeconds', () => {
    it('is unknown before the first item', () => {
        expect(etaSeconds(0, 12, 5000)).toBeNull();
    });
    it('extrapolates from the average so far', () => {
        expect(etaSeconds(3, 12, 6000)).toBe(18);
    });
});

describe('formatEta', () => {
    it('counts seconds, then minutes', () => {
        expect(formatEta(6)).toBe('~6 s left');
        expect(formatEta(125)).toBe('~2 min left');
        expect(formatEta(null)).toBe('');
        expect(formatEta(0)).toBe('');
    });
});

describe('createProgress on a terminal', () => {
    it('redraws a bar in place and ends the line when done', () => {
        const stream = fakeStream(true);
        let t = 0;
        const p = createProgress({ stream, now: () => t });
        const bar = p.bar('Checking', 4);
        t = 1000;
        bar.tick('25S4 R1 sebring');
        bar.done();
        const text = stream.text();
        expect(text).toContain('\r');
        expect(text).toContain('1/4');
        expect(text).toContain('25S4 R1 sebring');
        expect(text).toContain('~3 s left');
        expect(text.endsWith('\n')).toBe(true);
    });

    it('prints log lines above the bar, then redraws it', () => {
        const stream = fakeStream(true);
        const p = createProgress({ stream, now: () => 0 });
        p.bar('Grabbing frames', 12).tick();
        p.log('Retrying with a fresh URL...');
        const text = stream.text();
        const logAt = text.lastIndexOf('Retrying');
        expect(text.lastIndexOf('Grabbing frames')).toBeGreaterThan(logAt);
        expect(text.slice(logAt)).toContain('Retrying with a fresh URL...\n');
    });

    it('shows a step and its result on one line', () => {
        const stream = fakeStream(true);
        const p = createProgress({ stream, now: () => 0 });
        p.step('Finding the video stream').done();
        expect(stream.text()).toBe('Finding the video stream... done\n');
    });
});

describe('bar.show', () => {
    it('names the item being worked on without counting it as done', () => {
        const stream = fakeStream(true);
        const p = createProgress({ stream, now: () => 0 });
        const bar = p.bar('Checking', 4);
        bar.show('25S4 R1 sebring');
        const last = stream.writes.at(-1);
        expect(last).toContain('0/4');
        expect(last).toContain('25S4 R1 sebring');
    });
});

describe('createProgress off a terminal', () => {
    it('never redraws: a start line and an end line only', () => {
        const stream = fakeStream(false);
        const p = createProgress({ stream, now: () => 0 });
        const bar = p.bar('Checking', 3);
        bar.tick();
        bar.tick();
        bar.tick();
        bar.done();
        const text = stream.text();
        expect(text).not.toContain('\r');
        expect(text.trim().split('\n')).toHaveLength(2);
        expect(text).toContain('3/3');
    });
});
