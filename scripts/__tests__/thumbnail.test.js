import { describe, it, expect } from 'vitest';
import {
    rgbToHsv,
    scoreFrame,
    isTitleCard,
    candidateTimes,
    startSecondsFromUrl,
    thumbFileName,
    SAMPLE_WIDTH,
    SAMPLE_HEIGHT,
} from '../lib/thumbnail.mjs';

const RED = [200, 20, 30];
const GREY = [110, 110, 110];
const GRASS = [70, 120, 50];
const BLUE = [30, 60, 200];
// Orange-ish and bright, but dull: saturation about 0.5.
const TARMAC_IN_SUN = [190, 140, 95];

// A SAMPLE_WIDTH x SAMPLE_HEIGHT rgb24 buffer, coloured by paint(x, y).
function frame(paint) {
    const px = Buffer.alloc(SAMPLE_WIDTH * SAMPLE_HEIGHT * 3);
    for (let y = 0; y < SAMPLE_HEIGHT; y++) {
        for (let x = 0; x < SAMPLE_WIDTH; x++) {
            px.set(paint(x, y), (y * SAMPLE_WIDTH + x) * 3);
        }
    }
    return px;
}

describe('rgbToHsv', () => {
    it('puts pure red at hue 0, fully saturated', () => {
        expect(rgbToHsv(255, 0, 0)).toEqual([0, 1, 1]);
    });
    it('gives grey no saturation', () => {
        expect(rgbToHsv(128, 128, 128)[1]).toBe(0);
    });
    it('wraps a pinkish red to the top of the hue circle', () => {
        const [h] = rgbToHsv(220, 20, 60);
        expect(h).toBeGreaterThan(340);
    });
});

describe('scoreFrame', () => {
    it('scores an all-red frame as all red', () => {
        expect(scoreFrame(frame(() => RED))).toMatchObject({ hue: 0, dominant: 1, border: 1 });
    });

    it('finds the dominant hue whatever it is', () => {
        expect(scoreFrame(frame(() => BLUE))).toMatchObject({ hue: 240, dominant: 1, border: 1 });
    });

    it('scores a racing scene low: grey track is not vivid', () => {
        const score = scoreFrame(frame((x, y) => (y < 9 ? GREY : GRASS)));
        expect(score.dominant).toBe(0);
    });

    it('finds a red car in the middle, but not on the border', () => {
        // A big red car filling the centre half of the frame.
        const carInMiddle = frame((x, y) => (x >= 8 && x < 24 && y >= 4 && y < 14 ? RED : GREY));
        const score = scoreFrame(carInMiddle);
        expect(score.dominant).toBeCloseTo(160 / 576, 3);
        expect(score.border).toBe(0);
    });

    it('does not count dark, pale or dull colours as vivid', () => {
        expect(scoreFrame(frame(() => [40, 5, 5])).dominant).toBe(0); // too dark
        expect(scoreFrame(frame(() => [220, 170, 170])).dominant).toBe(0); // too pale
        expect(scoreFrame(frame(() => TARMAC_IN_SUN)).dominant).toBe(0); // too dull
    });

    it('measures brightness', () => {
        expect(scoreFrame(frame(() => [0, 0, 0])).brightness).toBe(0);
        expect(scoreFrame(frame(() => [255, 255, 255])).brightness).toBe(1);
    });
});

describe('isTitleCard', () => {
    const racing = { brightness: 0.5 };
    it('flags frames that are mostly one vivid colour, edge to edge', () => {
        // The three 26S4 grid cards scored like this.
        expect(isTitleCard({ ...racing, dominant: 0.74, border: 0.86 })).toBe(true);
        expect(isTitleCard({ ...racing, dominant: 0.51, border: 0.6 })).toBe(true);
    });
    it('flags a card in any colour', () => {
        expect(isTitleCard(scoreFrame(frame(() => BLUE)))).toBe(true);
    });
    it('keeps the most colourful real racing frames', () => {
        // The best-scoring good hq3s: a yellow car close up, a red one.
        expect(isTitleCard({ ...racing, dominant: 0.36, border: 0.29 })).toBe(false);
        expect(isTitleCard({ ...racing, dominant: 0.3, border: 0.08 })).toBe(false);
    });
    it('needs both: a red car filling the middle is not a title card', () => {
        expect(isTitleCard({ ...racing, dominant: 0.6, border: 0.2 })).toBe(false);
    });
    it('flags a black screen, but not night racing', () => {
        expect(isTitleCard(scoreFrame(frame(() => [5, 5, 8])))).toBe(true);
        expect(isTitleCard({ dominant: 0.05, border: 0.02, brightness: 0.21 })).toBe(false);
    });
});

describe('startSecondsFromUrl', () => {
    it('reads ?t=', () => {
        expect(startSecondsFromUrl('https://youtu.be/CGwgSwhQy7w?t=489')).toBe(489);
    });
    it('reads &t= on a watch URL', () => {
        expect(startSecondsFromUrl('https://www.youtube.com/watch?v=abc&t=915')).toBe(915);
    });
    it('is 0 without one', () => {
        expect(startSecondsFromUrl('https://youtu.be/CGwgSwhQy7w')).toBe(0);
    });
});

describe('candidateTimes', () => {
    it('starts 20 minutes after t, when the race is on, then moves later', () => {
        // t marks qualifying; the grid card comes about 10 minutes in.
        expect(candidateTimes(489)).toEqual([1689, 1989, 2289, 2889]);
    });
});

describe('thumbFileName', () => {
    it('names the file by season, round and track', () => {
        expect(thumbFileName('26S4', 10, 'ROAD_AMERICA')).toBe('26s4-r10-road-america.jpg');
    });
});
