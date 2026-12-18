import { describe, it, expect, vi, afterEach } from 'vitest';
import { mkdtempSync, writeFileSync, readFileSync, existsSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import path from 'path';
import {
    rgbToHsv,
    scoreFrame,
    isTitleCard,
    thumbnailFailure,
    cropLetterboxArgs,
    scoreCandidates,
    checkBroadcastThumbnail,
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

describe('thumbFileName', () => {
    it('names the file by season, round and track', () => {
        expect(thumbFileName('26S4', 10, 'ROAD_AMERICA')).toBe('26s4-r10-road-america.jpg');
    });
});

describe('thumbnailFailure', () => {
    const card = { hue: 0, dominant: 0.7, border: 0.8, brightness: 0.5 };
    const racing = { hue: 90, dominant: 0.2, border: 0.1, brightness: 0.5 };
    const none = { count: 0, largestShare: 0, largestCut: false };
    const five = { count: 5, largestShare: 0.1, largestCut: false };

    it('names a title card first, whatever the cars', () => {
        expect(thumbnailFailure(card, five, 'empty')).toBe('title-card');
    });
    it('fails a racing-coloured frame with no cars', () => {
        expect(thumbnailFailure(racing, none, 'empty')).toBe('no-cars');
    });
    it('uses only the colour rule without car counts', () => {
        expect(thumbnailFailure(racing, null, 'lonely')).toBeNull();
    });
});

describe('checkBroadcastThumbnail', () => {
    const URL = 'https://youtu.be/abcdefghijk?t=600';
    const CARD = { hue: 0, dominant: 0.7, border: 0.8, brightness: 0.5 };
    const RACING = { hue: 90, dominant: 0.2, border: 0.1, brightness: 0.5 };
    const dirs = [];
    afterEach(() => {
        for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
    });

    // A temp project: frames to choose from, and the files the check writes.
    function setup({ score = CARD, frames = 2 } = {}) {
        const root = mkdtempSync(path.join(tmpdir(), 'kamelgt-thumbcheck-'));
        dirs.push(root);
        const candidates = Array.from({ length: frames }, (_, i) => {
            const file = path.join(root, `frame${i + 1}.jpg`);
            writeFileSync(file, `frame ${i + 1}`);
            return { file, seconds: 3000 + i * 100, score: RACING, cars: null };
        });
        const grab = vi.fn(async () => candidates);
        const options = {
            seasonId: '26S4',
            roundNumber: 10,
            trackKey: 'ROAD_AMERICA',
            publicDir: path.join(root, 'public'),
            tempDir: root,
            keepPath: path.join(root, 'keep.json'),
            download: async (id, dest) => writeFileSync(dest, 'hq3'),
            scoreThumb: () => score,
            grab,
        };
        return { root, options, grab };
    }
    const thumbPath = (root) => path.join(root, 'public/custom-thumbs/26s4-r10-road-america.jpg');

    it('keeps a thumbnail that passes without grabbing frames', async () => {
        const { options, grab } = setup({ score: RACING });
        const result = await checkBroadcastThumbnail(URL, options);
        expect(result.status).toBe('ok');
        expect(grab).not.toHaveBeenCalled();
    });

    it('gives up without asking when every frame is a title card', async () => {
        const { options } = setup({ frames: 0 });
        const choose = vi.fn();
        const result = await checkBroadcastThumbnail(URL, { ...options, choose });
        expect(result.status).toBe('unfixed');
        expect(choose).not.toHaveBeenCalled();
    });

    it('saves the frame picked by number', async () => {
        const { root, options } = setup();
        const choose = vi.fn(async () => ({ kind: 'frame', index: 1 }));
        const result = await checkBroadcastThumbnail(URL, { ...options, choose });
        expect(result).toMatchObject({
            status: 'fixed',
            reason: 'title-card',
            thumb: '/custom-thumbs/26s4-r10-road-america.jpg',
        });
        expect(readFileSync(thumbPath(root), 'utf8')).toBe('frame 2');
        expect(choose.mock.calls[0][1].reason).toBe('title-card');
    });

    it('saves the automatic pick by default', async () => {
        const { root, options } = setup({ frames: 3 });
        const result = await checkBroadcastThumbnail(URL, options);
        expect(result.status).toBe('fixed');
        expect(readFileSync(thumbPath(root), 'utf8')).toBe('frame 2');
    });

    it('records a keep in the keep list and saves nothing', async () => {
        const { root, options } = setup();
        const choose = async () => ({ kind: 'keep' });
        const result = await checkBroadcastThumbnail(URL, { ...options, choose });
        expect(result.status).toBe('kept');
        expect(JSON.parse(readFileSync(options.keepPath, 'utf8'))).toEqual([
            { id: 'abcdefghijk', broadcast: '26S4 R10 road-america' },
        ]);
        expect(existsSync(thumbPath(root))).toBe(false);
    });

    it('writes nothing on skip', async () => {
        const { root, options } = setup();
        const choose = async () => ({ kind: 'skip' });
        const result = await checkBroadcastThumbnail(URL, { ...options, choose });
        expect(result.status).toBe('skipped');
        expect(existsSync(options.keepPath)).toBe(false);
        expect(existsSync(thumbPath(root))).toBe(false);
    });

    it('judges on colour alone when the detector throws', async () => {
        const { options, grab } = setup({ score: RACING });
        const log = vi.fn();
        const detector = {
            detect: async () => {
                throw new Error('ONNX error');
            },
        };
        const crop = (src, dest) => writeFileSync(dest, 'cropped');
        const result = await checkBroadcastThumbnail(URL, { ...options, detector, crop, log });
        expect(result).toMatchObject({ status: 'ok', cars: null });
        expect(grab).not.toHaveBeenCalled();
        expect(log.mock.calls.flat().join(' ')).toContain('ONNX error');
    });

    it('fails a racing-coloured thumbnail with no cars when a detector is given', async () => {
        const { options, grab } = setup({ score: RACING });
        const detector = { detect: async () => [] };
        const crop = (src, dest) => writeFileSync(dest, 'cropped');
        const result = await checkBroadcastThumbnail(URL, {
            ...options,
            detector,
            crop,
            choose: async () => ({ kind: 'skip' }),
        });
        expect(result).toMatchObject({ status: 'skipped', reason: 'no-cars' });
        expect(result.cars.count).toBe(0);
        expect(grab).toHaveBeenCalled();
    });
});

describe('cropLetterboxArgs', () => {
    it('saves the crop at high JPEG quality, as the detector was measured on', () => {
        // At ffmpeg's default quality, borderline cars stopped being detected.
        const args = cropLetterboxArgs('in.jpg', 'out.jpg');
        expect(args[args.indexOf('-q:v') + 1]).toBe('2');
        expect(args).toContain('crop=iw:iw*9/16');
        expect(args.at(-1)).toBe('out.jpg');
    });
});

describe('scoreCandidates', () => {
    const RACING = { hue: 90, dominant: 0.2, border: 0.1, brightness: 0.5 };
    const frames = [
        { file: 'a.jpg', seconds: 1 },
        { file: 'b.jpg', seconds: 2 },
    ];

    it('drops only the frame the detector fails on', async () => {
        const log = vi.fn();
        const detector = {
            detect: async (file) => {
                if (file === 'a.jpg') throw new Error('bad frame');
                return [];
            },
        };
        const out = await scoreCandidates(frames, { detector, score: () => RACING, log });
        expect(out.map((c) => c.file)).toEqual(['b.jpg']);
        expect(log.mock.calls.flat().join(' ')).toContain('bad frame');
    });

    it('drops a frame that cannot be read', async () => {
        const score = (file) => {
            if (file === 'b.jpg') throw new Error('truncated');
            return RACING;
        };
        const out = await scoreCandidates(frames, { detector: null, score, log: () => {} });
        expect(out.map((c) => c.file)).toEqual(['a.jpg']);
    });
});
