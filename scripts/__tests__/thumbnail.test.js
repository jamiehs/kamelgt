import { describe, it, expect, vi, afterEach } from 'vitest';
import {
    mkdtempSync,
    mkdirSync,
    writeFileSync,
    readFileSync,
    readdirSync,
    existsSync,
    copyFileSync,
    rmSync,
} from 'fs';
import { tmpdir } from 'os';
import path from 'path';
import {
    rgbToHsv,
    scoreFrame,
    isTitleCard,
    thumbnailFailure,
    cropLetterboxArgs,
    scoreCandidates,
    archiveFolder,
    grabFrames,
    shortError,
    streamInfoArgs,
    thumbnailTargets,
    archiveFileName,
    checkBroadcastThumbnail,
    judgeThumbnail,
    passMessage,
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
            return {
                file,
                seconds: 3000 + i * 100,
                score: RACING,
                cars: { count: i + 3, largestShare: 0.1, largestCut: false },
            };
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
            saveThumb: copyFileSync,
            grab,
        };
        return { root, options, grab };
    }
    const thumbPath = (root) => path.join(root, 'public/custom-thumbs/26s4-r10-road-america.jpg');

    it("treats a thumbnail YouTube hasn't made yet as a failure and offers frames", async () => {
        const { root, options, grab } = setup();
        const log = vi.fn();
        const result = await checkBroadcastThumbnail(URL, {
            ...options,
            download: async () => {
                throw new Error('hq3 for abcdefghijk: HTTP 404');
            },
            choose: async () => ({ kind: 'frame', index: 0 }),
            log,
        });
        expect(grab).toHaveBeenCalled();
        expect(result.status).toBe('fixed');
        expect(result.reason).toBe('no-thumbnail');
        expect(existsSync(thumbPath(root))).toBe(true);
        expect(log).toHaveBeenCalledWith(expect.stringContaining('HTTP 404'));
    });

    it('passes the round to the grabber', async () => {
        const { options, grab } = setup();
        await checkBroadcastThumbnail(URL, { ...options, choose: async () => ({ kind: 'skip' }) });
        expect(grab).toHaveBeenCalledWith(
            URL,
            expect.any(String),
            expect.objectContaining({
                seasonId: '26S4',
                roundNumber: 10,
                trackKey: 'ROAD_AMERICA',
            }),
        );
    });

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

    it('saves the automatic pick (most cars) by default', async () => {
        const { root, options } = setup({ frames: 3 });
        const result = await checkBroadcastThumbnail(URL, options);
        expect(result.status).toBe('fixed');
        expect(readFileSync(thumbPath(root), 'utf8')).toBe('frame 3');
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

    it('archives every racing frame and the sheet', async () => {
        const { root, options } = setup();
        const archiveRoot = path.join(root, 'archive');
        const makeSheet = vi.fn((tiles, dest) => writeFileSync(dest, 'sheet'));
        await checkBroadcastThumbnail(URL, { ...options, archiveRoot, makeSheet });
        const folder = path.join(archiveRoot, '26S4/r10-road-america');
        expect(readdirSync(folder).sort()).toEqual([
            'cars-03 0h50m00s.jpg',
            'cars-04 0h51m40s.jpg',
            'sheet.jpg',
        ]);
        expect(readFileSync(path.join(folder, 'cars-04 0h51m40s.jpg'), 'utf8')).toBe('frame 2');
        expect(makeSheet.mock.calls[0][0].map((t) => t.label)).toEqual(['1', '2']);
    });

    it("archives a passing thumbnail's frames when asked to always", async () => {
        const { root, options, grab } = setup({ score: RACING });
        const archiveRoot = path.join(root, 'archive');
        const makeSheet = (tiles, dest) => writeFileSync(dest, 'sheet');
        const result = await checkBroadcastThumbnail(URL, {
            ...options,
            archiveRoot,
            archiveAlways: true,
            makeSheet,
        });
        expect(result.status).toBe('ok');
        expect(grab).toHaveBeenCalled();
        expect(readdirSync(path.join(archiveRoot, '26S4/r10-road-america'))).toHaveLength(3);
    });

    it("replaces an earlier run's archive folder", async () => {
        const { root, options } = setup();
        const archiveRoot = path.join(root, 'archive');
        const folder = path.join(archiveRoot, '26S4/r10-road-america');
        mkdirSync(folder, { recursive: true });
        writeFileSync(path.join(folder, 'cars-01 0h10m00s.jpg'), 'old');
        const makeSheet = (tiles, dest) => writeFileSync(dest, 'sheet');
        await checkBroadcastThumbnail(URL, { ...options, archiveRoot, makeSheet });
        expect(readdirSync(folder)).not.toContain('cars-01 0h10m00s.jpg');
    });

    it('offers frames for a passing thumbnail when forced', async () => {
        const { options, grab } = setup({ score: RACING });
        const choose = vi.fn(async () => ({ kind: 'skip' }));
        const result = await checkBroadcastThumbnail(URL, { ...options, force: true, choose });
        expect(result).toMatchObject({ status: 'skipped', reason: 'forced' });
        expect(grab).toHaveBeenCalled();
        expect(choose.mock.calls[0][1].reason).toBe('forced');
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

    it('keeps a no-car thumbnail that is a scenic shot', async () => {
        const { options, grab } = setup({ score: RACING });
        const log = vi.fn();
        const sceneScorer = { score: vi.fn(async () => 0.93) };
        const result = await checkBroadcastThumbnail(URL, {
            ...options,
            detector: { detect: async () => [] },
            crop: (src, dest) => writeFileSync(dest, 'cropped'),
            sceneScorer,
            log,
        });
        expect(result).toMatchObject({ status: 'ok', scenic: 0.93 });
        expect(grab).not.toHaveBeenCalled();
        expect(sceneScorer.score).toHaveBeenCalledWith(expect.any(String), 'ROAD_AMERICA');
        expect(log.mock.calls.flat().join(' ')).toContain('scenic shot (0.93)');
    });
});

describe('judgeThumbnail', () => {
    const CARD = { hue: 0, dominant: 0.7, border: 0.8, brightness: 0.5 };
    const RACING = { hue: 90, dominant: 0.2, border: 0.1, brightness: 0.5 };
    const NO_CARS = { detect: async () => [] };
    const MANY_CARS = {
        detect: async () =>
            [0.1, 0.3, 0.5].map((x) => ({
                label: 'car',
                score: 0.9,
                box: { xmin: x, ymin: 0.5, xmax: x + 0.1, ymax: 0.6 },
            })),
    };
    const dirs = [];
    afterEach(() => {
        for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
    });
    function judge({ score = RACING, detector = NO_CARS, scenic = 0.93, ...rest } = {}) {
        const root = mkdtempSync(path.join(tmpdir(), 'kamelgt-judge-'));
        dirs.push(root);
        const file = path.join(root, 'abc.jpg');
        writeFileSync(file, 'hq3');
        const sceneScorer = { score: vi.fn(async () => scenic) };
        const verdict = judgeThumbnail(file, {
            trackKey: 'ROAD_AMERICA',
            detector,
            sceneScorer,
            carLine: 'empty',
            scoreThumb: () => score,
            crop: (src, dest) => writeFileSync(dest, 'cropped'),
            ...rest,
        });
        return { verdict, sceneScorer };
    }

    it('passes a no-car frame that scores as scenic', async () => {
        const { verdict } = judge();
        expect(await verdict).toMatchObject({ reason: null, scenic: 0.93 });
    });
    it('fails it just under the line', async () => {
        const { verdict } = judge({ scenic: 0.84 });
        expect(await verdict).toMatchObject({ reason: 'no-cars', scenic: 0.84 });
    });
    it('never rescues a title card', async () => {
        const { verdict, sceneScorer } = judge({ score: CARD });
        expect((await verdict).reason).toBe('title-card');
        expect(sceneScorer.score).not.toHaveBeenCalled();
    });
    it('does not ask with the car check off', async () => {
        const { verdict, sceneScorer } = judge({ carLine: 'off' });
        expect((await verdict).reason).toBeNull();
        expect(sceneScorer.score).not.toHaveBeenCalled();
    });
    it('does not ask when the cars pass', async () => {
        const { verdict, sceneScorer } = judge({ detector: MANY_CARS });
        expect((await verdict).reason).toBeNull();
        expect(sceneScorer.score).not.toHaveBeenCalled();
    });
    it('keeps the failure when the scenic check has no answer', async () => {
        const { verdict } = judge({ scenic: null });
        expect(await verdict).toMatchObject({ reason: 'no-cars', scenic: null });
    });
    it('still forces a scenic pass when asked', async () => {
        const { verdict } = judge({ force: true });
        expect((await verdict).reason).toBe('forced');
    });
    it('works without a scenic scorer', async () => {
        const { verdict } = judge({ sceneScorer: null });
        expect(await verdict).toMatchObject({ reason: 'no-cars', scenic: null });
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
    it('ticks a bar per frame when counting cars', async () => {
        const ticks = [];
        const progress = {
            bar: (label, total) => ({ tick: () => ticks.push(label), done: () => {} }),
        };
        const frames = [
            { file: 'a.jpg', seconds: 1 },
            { file: 'b.jpg', seconds: 2 },
        ];
        await scoreCandidates(frames, {
            detector: { detect: async () => [] },
            score: () => ({ hue: 90, dominant: 0.2, border: 0.1, brightness: 0.5 }),
            progress,
        });
        expect(ticks).toEqual(['  Counting cars', '  Counting cars']);
    });

    it("keeps each frame's row", async () => {
        const kept = await scoreCandidates([{ file: 'a.jpg', seconds: 1, row: 2 }], {
            score: () => ({ hue: 90, dominant: 0.2, border: 0.1, brightness: 0.5 }),
        });
        expect(kept[0].row).toBe(2);
    });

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

describe('archiveFolder', () => {
    it('names the folder by season, round and track', () => {
        expect(archiveFolder('/a', '26S4', 10, 'ROAD_AMERICA')).toBe('/a/26S4/r10-road-america');
    });
});

describe('archiveFileName', () => {
    it('leads with the car count, so busy frames sort together', () => {
        const cars = { count: 14, largestShare: 0.1, largestCut: false };
        expect(archiveFileName(3735, cars)).toBe('cars-14 1h02m15s.jpg');
    });
    it('pads the count and the time', () => {
        const cars = { count: 3, largestShare: 0.1, largestCut: false };
        expect(archiveFileName(300, cars)).toBe('cars-03 0h05m00s.jpg');
    });
    it('uses the time alone without car counts', () => {
        expect(archiveFileName(300, null)).toBe('0h05m00s.jpg');
    });
});

describe('grabFrames', () => {
    it('retries failed frames with a fresh stream URL', async () => {
        let urls = 0;
        const getStream = async () => `url${++urls}`;
        const tried = [];
        // The first URL is refused; the second works.
        const grabOne = async (stream, seconds) => {
            tried.push(`${stream}@${seconds}`);
            if (stream === 'url1') throw new Error('403 Forbidden');
            return `${seconds}.jpg`;
        };
        const frames = await grabFrames([10, 20], {
            getStream,
            grabOne,
            wait: async () => {},
            log: () => {},
        });
        expect(frames).toEqual([
            { file: '10.jpg', seconds: 10 },
            { file: '20.jpg', seconds: 20 },
        ]);
        expect(urls).toBe(2);
        expect(tried.filter((t) => t.startsWith('url2'))).toHaveLength(2);
    });

    it('gives up after the last retry and keeps what worked', async () => {
        const grabOne = async (stream, seconds) => {
            if (seconds === 20) throw new Error('403 Forbidden');
            return `${seconds}.jpg`;
        };
        const log = vi.fn();
        const frames = await grabFrames([10, 20], {
            getStream: async () => 'url',
            grabOne,
            retries: 2,
            wait: async () => {},
            log,
        });
        expect(frames.map((f) => f.seconds)).toEqual([10]);
    });
});

describe('grabFrames progress', () => {
    function fakeProgress() {
        const bars = [];
        return {
            bars,
            bar: (label, total) => {
                const b = { label, total, ticks: 0, done: false };
                bars.push(b);
                return { tick: () => b.ticks++, done: () => (b.done = true) };
            },
            log: () => {},
            step: () => ({ done: () => {} }),
        };
    }

    it('ticks once per frame grabbed, retries included', async () => {
        const progress = fakeProgress();
        let calls = 0;
        const grabOne = async (stream, seconds) => {
            calls++;
            if (calls === 1) throw new Error('403 Forbidden');
            return `${seconds}.jpg`;
        };
        await grabFrames([10, 20, 30], {
            getStream: async () => 'url',
            grabOne,
            wait: async () => {},
            progress,
        });
        expect(progress.bars[0]).toMatchObject({ total: 3, ticks: 3, done: true });
    });

    it('hands the abort signal to each grab', async () => {
        const controller = new AbortController();
        const seen = [];
        await grabFrames([10], {
            getStream: async () => 'url',
            grabOne: async (stream, seconds, signal) => {
                seen.push(signal);
                return 'f.jpg';
            },
            signal: controller.signal,
        });
        expect(seen).toEqual([controller.signal]);
    });
});

describe('grabFrames fallback', () => {
    it('tells getStream which attempt it is, so the last can step down', async () => {
        const attempts = [];
        await grabFrames([10], {
            getStream: async (attempt) => {
                attempts.push(attempt);
                return `url${attempt}`;
            },
            grabOne: async (stream) => {
                if (stream !== 'url2') throw new Error('403 Forbidden');
                return 'f.jpg';
            },
            wait: async () => {},
        });
        expect(attempts).toEqual([0, 1, 2]);
    });

    it('counts a refused stream lookup as a failed attempt, not the end', async () => {
        const frames = await grabFrames([10, 20], {
            getStream: async (attempt) => {
                if (attempt === 0) throw new Error('Requested format is not available');
                return 'url';
            },
            grabOne: async (stream, seconds) => `${seconds}.jpg`,
            wait: async () => {},
        });
        expect(frames.map((f) => f.seconds)).toEqual([10, 20]);
    });
});

describe('shortError', () => {
    it('keeps the last line of ffmpeg output, without stream URLs', () => {
        const err = {
            stderr: Buffer.from(
                '[in#0] Error opening input: Server returned 403 Forbidden (access denied)\n' +
                    'Error opening input file https://rr3.googlevideo.com/videoplayback?ip=1.2.3.4&sig=x.\n' +
                    'Error opening input files: Server returned 403 Forbidden (access denied)\n',
            ),
        };
        expect(shortError(err)).toBe(
            'Error opening input files: Server returned 403 Forbidden (access denied)',
        );
        expect(shortError({ message: 'see https://a.b/c?ip=1.2.3.4 now' })).toBe(
            'see <stream URL> now',
        );
    });
});

describe('streamInfoArgs', () => {
    it('can ask as the fallback client', () => {
        const args = streamInfoArgs('https://youtu.be/abcdefghijk', 'mweb');
        expect(args[args.indexOf('--extractor-args') + 1]).toBe('youtube:player_client=mweb');
    });

    it('leaves the client to yt-dlp by default', () => {
        expect(streamInfoArgs('https://youtu.be/abcdefghijk')).not.toContain('--extractor-args');
    });

    it('asks for a direct file, never an HLS playlist that must be read from the start', () => {
        // An m3u8 stream can't be seeked by byte range: a frame 43 minutes
        // in meant downloading 43 minutes of 1440p video.
        const args = streamInfoArgs('https://youtu.be/abcdefghijk?t=600');
        expect(args[args.indexOf('-f') + 1]).toBe('bv*[protocol=https]');
        expect(args.at(-1)).toBe('https://youtu.be/abcdefghijk');
    });
});

describe('thumbnailTargets', () => {
    const v = (n) => `https://youtu.be/video${String(n).padStart(6, '0')}?t=600`;
    const blocks = [
        {
            id: '25S4',
            entries: [
                { trackKey: 'SEBRING', url: v(1) },
                { trackKey: 'SPA', url: v(2), thumb: '/custom-thumbs/x.jpg' },
                { trackKey: 'MONZA' },
                { trackKey: 'ROAD_AMERICA', url: v(4) },
            ],
        },
        { id: '26S1', entries: [{ trackKey: 'DAYTONA', url: v(5) }] },
    ];
    const names = (targets) => targets.map((t) => `${t.seasonId} R${t.index + 1}`);

    it('takes every broadcast with a video and no thumbnail of its own', () => {
        expect(names(thumbnailTargets(blocks))).toEqual(['25S4 R1', '25S4 R4', '26S1 R1']);
    });

    it('narrows to a season, ignoring case', () => {
        expect(names(thumbnailTargets(blocks, { seasonId: '25s4' }))).toEqual([
            '25S4 R1',
            '25S4 R4',
        ]);
    });

    it('narrows to one round of a season', () => {
        expect(names(thumbnailTargets(blocks, { seasonId: '25S4', round: 4 }))).toEqual([
            '25S4 R4',
        ]);
    });

    it('leaves out kept videos', () => {
        const keep = new Set(['video000001']);
        expect(names(thumbnailTargets(blocks, { seasonId: '25S4', keep }))).toEqual(['25S4 R4']);
    });
});

describe('passMessage', () => {
    it('says a passing thumbnail shows racing', () => {
        expect(passMessage({ status: 'ok', scenic: null })).toBe('  It shows racing; keeping it.');
    });
    it('says nothing more for a scenic shot, which the check already announced', () => {
        expect(passMessage({ status: 'ok', scenic: 0.96 })).toBeNull();
    });
});
