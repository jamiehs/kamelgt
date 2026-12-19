// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { towerShare, gridEnd, spreadPicks, burstTimes } from '../lib/pace-lap.mjs';

const scan = (seconds, card) => ({ seconds, card });

/** w x h rgb24, grey, with the timing-tower strip painted red. */
function redStrip(w, h) {
    const buf = Buffer.alloc(w * h * 3, 128);
    for (let y = Math.floor(h * 0.15); y < h * 0.75; y++) {
        for (let x = Math.floor(w * 0.01); x < w * 0.11; x++) {
            const i = (y * w + x) * 3;
            buf[i] = 220;
            buf[i + 1] = 20;
            buf[i + 2] = 30;
        }
    }
    return buf;
}

describe('gridEnd', () => {
    it('is the first scan of a clear pair after the cards', () => {
        const scans = [
            scan(500, false),
            scan(510, true),
            scan(520, false), // a wipe between cards
            scan(530, true),
            scan(540, false),
            scan(550, false),
        ];
        expect(gridEnd(scans)).toBe(540);
    });

    it('gives null when there are no cards', () => {
        expect(gridEnd([scan(500, false), scan(510, false)])).toBeNull();
    });

    it('gives null when the cards never end', () => {
        expect(gridEnd([scan(500, true), scan(510, false)])).toBeNull();
    });
});

describe('towerShare', () => {
    it('is the share of red pixels in the left strip', () => {
        expect(towerShare(redStrip(100, 100), 100, 100)).toBeCloseTo(1);
        expect(towerShare(Buffer.alloc(100 * 100 * 3, 128), 100, 100)).toBe(0);
    });
});

describe('spreadPicks', () => {
    it('takes the best first, at least 20 s apart, in time order', () => {
        const frames = [
            [0, 1],
            [5, 9],
            [10, 8],
            [30, 7],
            [50, 2],
            [70, 6],
        ].map(([seconds, rank]) => ({ seconds, rank }));
        expect(spreadPicks(frames).map((f) => f.seconds)).toEqual([5, 30, 50, 70]);
    });

    it('returns fewer when the lap is short', () => {
        const frames = [0, 5, 10, 15].map((seconds) => ({ seconds, rank: seconds }));
        expect(spreadPicks(frames).map((f) => f.seconds)).toEqual([15]);
    });
});

describe('burstTimes', () => {
    it('gives four frames a second apart for each start', () => {
        expect(burstTimes([100, 200])).toEqual([100, 101, 102, 103, 200, 201, 202, 203]);
    });
});
