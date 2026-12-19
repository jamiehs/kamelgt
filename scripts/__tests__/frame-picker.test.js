// @vitest-environment node
import { describe, it, expect } from 'vitest';
import {
    middleOutTimes,
    middleOutSlots,
    parsePickAnswer,
    autoPick,
    sheetArgs,
    sheetTiles,
} from '../lib/frame-picker.mjs';

const half = () => 0.5;

describe('middleOutSlots', () => {
    it('splits the middle half of the race into equal slots', () => {
        // ?t=0, 4500 s video: race 900..4500, middle half 1800..3600.
        expect(middleOutSlots(0, 4500, 4)).toEqual([
            { low: 1800, high: 2250 },
            { low: 2250, high: 2700 },
            { low: 2700, high: 3150 },
            { low: 3150, high: 3600 },
        ]);
    });
});

describe('middleOutTimes', () => {
    // Qualifying starts at 10:00; the race at 25:00 and runs 80 minutes.
    const start = 600;
    const duration = 600 + 900 + 4800;

    it('spreads 12 times over the middle half of the race', () => {
        const times = middleOutTimes(start, duration, 12, half);
        expect(times).toHaveLength(12);
        expect(times).toEqual([...times].sort((a, b) => a - b));
        expect(times[0]).toBeGreaterThanOrEqual(1500 + 1200);
        expect(times[11]).toBeLessThanOrEqual(1500 + 3600);
    });

    it('puts each time inside its own slot', () => {
        const low = middleOutTimes(start, duration, 12, () => 0);
        const high = middleOutTimes(start, duration, 12, () => 0.999);
        expect(low[0]).toBe(2700);
        expect(high[0]).toBe(2899);
        expect(low[1]).toBe(2900);
    });

    it('uses a 60-minute race when the length is unknown', () => {
        const times = middleOutTimes(start, null, 12, () => 0);
        expect(times[0]).toBe(1500 + 900);
        expect(times[11]).toBeLessThan(1500 + 2700);
    });

    it('keeps every time inside a video shorter than the race start', () => {
        const times = middleOutTimes(3000, 2000, 12, half);
        expect(times).toHaveLength(12);
        for (const t of times) {
            expect(t).toBeGreaterThanOrEqual(0);
            expect(t).toBeLessThan(2000);
        }
    });

    it('takes the count asked for', () => {
        expect(middleOutTimes(start, duration, 4, half)).toHaveLength(4);
    });
});

describe('parsePickAnswer', () => {
    it('reads a tile number as a 0-based index', () => {
        expect(parsePickAnswer('3', 12)).toEqual({ kind: 'frame', index: 2 });
        expect(parsePickAnswer('12', 12)).toEqual({ kind: 'frame', index: 11 });
    });

    it('reads the letters, ignoring case and spaces', () => {
        expect(parsePickAnswer(' D ', 12)).toEqual({ kind: 'keep' });
        expect(parsePickAnswer('a', 12)).toEqual({ kind: 'auto' });
        expect(parsePickAnswer('S', 12)).toEqual({ kind: 'skip' });
    });

    it('rejects anything else', () => {
        for (const bad of ['0', '13', '', 'x', '2.5', '-1', 'da']) {
            expect(parsePickAnswer(bad, 12)).toBeNull();
        }
        expect(parsePickAnswer('5', 4)).toBeNull();
    });
});

describe('autoPick', () => {
    const c = (seconds, count) => ({
        file: `${seconds}.jpg`,
        seconds,
        score: {},
        cars: count === null ? null : { count, largestShare: 0.1, largestCut: false },
    });

    it('picks the frame with the most cars', () => {
        expect(autoPick([c(100, 2), c(200, 7), c(300, 4)], 'empty').seconds).toBe(200);
    });

    it('treats counts above the cap as equal, so the earlier frame wins', () => {
        expect(autoPick([c(100, 14), c(200, 20)], 'empty').seconds).toBe(100);
    });

    it('drops frames that fail the car check', () => {
        expect(autoPick([c(100, 1), c(200, 0)], 'lonely')).toBeNull();
        expect(autoPick([c(100, 1), c(200, 0)], 'empty').seconds).toBe(100);
    });

    it('without a detector, picks the frame nearest the middle time', () => {
        const picked = autoPick([c(100, null), c(200, null), c(300, null), c(900, null)], 'empty');
        expect(picked.seconds).toBe(200);
    });

    it('picks the most car fill when every frame has a fill', () => {
        const f = (seconds, count, fill) => ({
            ...c(seconds, count),
            cars: { ...c(seconds, count).cars, fill },
        });
        expect(autoPick([f(100, 30, 0.003), f(200, 4, 0.05)], 'empty').seconds).toBe(200);
        expect(autoPick([f(100, 3, 0.05), f(200, 4, 0.05)], 'empty').seconds).toBe(100);
    });

    it('gives null for no candidates', () => {
        expect(autoPick([], 'empty')).toBeNull();
    });
});

describe('sheetArgs', () => {
    const tiles = (n) =>
        Array.from({ length: n }, (_, i) => ({ file: `/t/${i}.jpg`, label: String(i + 1) }));

    it('fills a short last row with black tiles', () => {
        const args = sheetArgs(tiles(5), '/t/sheet.jpg');
        const inputs = args.filter((a, i) => args[i - 1] === '-i');
        expect(inputs.filter((a) => a.startsWith('/t/'))).toHaveLength(5);
        expect(inputs.filter((a) => a.startsWith('color=black:s=320x180'))).toHaveLength(3);
        const filter = args[args.indexOf('-filter_complex') + 1];
        expect(filter).toContain('xstack=inputs=8');
        expect(filter).toContain('expansion=none');
        expect(args.at(-1)).toBe('/t/sheet.jpg');
    });

    it('fills gaps inside the sheet with black tiles', () => {
        const t = tiles(3);
        const args = sheetArgs([t[0], null, t[1], t[2]], '/t/sheet.jpg');
        const inputs = args.filter((a, i) => args[i - 1] === '-i');
        expect(inputs[1].startsWith('color=black')).toBe(true);
        expect(inputs[2]).toBe('/t/1.jpg');
    });

    it('needs no filler for a full sheet', () => {
        const args = sheetArgs(tiles(12), '/t/sheet.jpg');
        expect(args.some((a) => a.startsWith('color=black'))).toBe(false);
        expect(args[args.indexOf('-filter_complex') + 1]).toContain('xstack=inputs=12');
    });
});

describe('sheetTiles', () => {
    it('keeps each row in its own line, padding short rows with gaps', () => {
        const c = (file, row) => ({ file, row, cars: null });
        // Row 0 lost a frame; row 2 is missing entirely; row 3 is full.
        const tiles = sheetTiles([
            c('p1', 0),
            c('p2', 0),
            c('p3', 0),
            c('a1', 1),
            c('a2', 1),
            c('a3', 1),
            c('a4', 1),
            c('c1', 3),
            c('c2', 3),
            c('c3', 3),
            c('c4', 3),
        ]);
        expect(tiles).toHaveLength(12);
        expect(tiles[3]).toBeNull();
        expect(tiles[4]).toEqual({ file: 'a1', label: '4', note: '' });
        expect(tiles[8].label).toBe('8');
    });

    it('pads a short last row only when rows are known', () => {
        const c = (file, row) => ({ file, row, cars: null });
        expect(sheetTiles([c('a', 1), c('b', 1)])).toHaveLength(4);
        expect(
            sheetTiles([
                { file: 'a', cars: null },
                { file: 'b', cars: null },
            ]),
        ).toHaveLength(2);
    });

    it('numbers the tiles and notes their car counts', () => {
        const stats = (count) => ({ count, largestShare: 0.1, largestCut: false });
        const tiles = sheetTiles([
            { file: 'a.jpg', cars: stats(1) },
            { file: 'b.jpg', cars: stats(5) },
            { file: 'c.jpg', cars: null },
        ]);
        expect(tiles).toEqual([
            { file: 'a.jpg', label: '1', note: '1 car' },
            { file: 'b.jpg', label: '2', note: '5 cars' },
            { file: 'c.jpg', label: '3', note: '' },
        ]);
    });
});
