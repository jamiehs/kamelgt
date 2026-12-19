// @vitest-environment node
import { describe, it, expect, vi } from 'vitest';
import {
    SCENIC_LINE,
    SCENIC_LABELS,
    OTHER_LABELS,
    signName,
    sceneLabels,
    scenicScore,
    createSceneScorer,
    createSceneScorerShowing,
} from '../lib/scene-score.mjs';

describe('signName', () => {
    it("upper-cases the track's title", () => {
        expect(signName('ROAD_AMERICA')).toBe('ROAD AMERICA');
        expect(signName('TWIN_RING_MOTEGI')).toBe('MOBILITY RESORT MOTEGI');
    });
    it('drops the layout after " - "', () => {
        expect(signName('DAYTONA_NASCAR_ROAD')).toBe('DAYTONA');
    });
    it('falls back to the key for a track it does not know', () => {
        expect(signName('NO_SUCH_TRACK')).toBe('NO SUCH TRACK');
    });
});

describe('sceneLabels', () => {
    const { scenic, all } = sceneLabels('SEBRING');
    it("ends the scenic labels with the track's sign", () => {
        expect(scenic).toEqual([...SCENIC_LABELS, 'a sign that says SEBRING']);
    });
    it('puts all twelve labels in one list, scenic first', () => {
        expect(all).toHaveLength(12);
        expect(all.slice(0, 4)).toEqual(scenic);
        expect(all.slice(4)).toEqual(OTHER_LABELS);
    });
});

describe('scenicScore', () => {
    it("sums the scenic labels' share", () => {
        const output = [
            { label: 'a scenic view of a race track', score: 0.5 },
            { label: 'a person on a webcam', score: 0.3 },
            { label: 'a sign that says SEBRING', score: 0.2 },
        ];
        expect(scenicScore(output, sceneLabels('SEBRING').scenic)).toBeCloseTo(0.7);
    });
    it('passes at 0.85', () => {
        expect(SCENIC_LINE).toBe(0.85);
    });
});

describe('createSceneScorer', () => {
    const OUTPUT = [
        { label: 'a scenic view of a race track', score: 0.6 },
        { label: 'a sign that says SEBRING', score: 0.3 },
        { label: 'a person on a webcam', score: 0.1 },
    ];
    const fakeClassifier = () => vi.fn(async () => OUTPUT);

    it('does not load CLIP until something is scored', () => {
        const load = vi.fn();
        createSceneScorer({ load });
        expect(load).not.toHaveBeenCalled();
    });

    it("loads CLIP once and scores with the round's labels", async () => {
        const classify = fakeClassifier();
        const load = vi.fn(async () => classify);
        const scorer = createSceneScorer({ load });
        expect(await scorer.score('a.jpg', 'SEBRING')).toBeCloseTo(0.9);
        await scorer.score('b.jpg', 'SEBRING');
        expect(load).toHaveBeenCalledTimes(1);
        expect(classify).toHaveBeenCalledWith('a.jpg', sceneLabels('SEBRING').all);
    });

    it('gives null, and says so once, when CLIP fails to load', async () => {
        const log = vi.fn();
        const scorer = createSceneScorer({
            load: async () => Promise.reject(new Error('offline')),
            log,
        });
        expect(await scorer.score('a.jpg', 'SEBRING')).toBeNull();
        expect(await scorer.score('b.jpg', 'SEBRING')).toBeNull();
        expect(log).toHaveBeenCalledTimes(1);
        expect(log.mock.calls[0][0]).toContain('Scenic check unavailable');
        expect(log.mock.calls[0][0]).toContain('offline');
    });

    it('gives null for one image CLIP fails on, and goes on', async () => {
        const log = vi.fn();
        const classify = vi
            .fn()
            .mockRejectedValueOnce(new Error('bad jpeg'))
            .mockResolvedValueOnce(OUTPUT);
        const scorer = createSceneScorer({ load: async () => classify, log });
        expect(await scorer.score('a.jpg', 'SEBRING')).toBeNull();
        expect(await scorer.score('b.jpg', 'SEBRING')).toBeCloseTo(0.9);
        expect(log).toHaveBeenCalledTimes(1);
    });

    it('gives null, not an error, for a broadcast with no track', async () => {
        const log = vi.fn();
        const scorer = createSceneScorer({ load: async () => fakeClassifier(), log });
        expect(await scorer.score('a.jpg', null)).toBeNull();
        expect(log).toHaveBeenCalledTimes(1);
    });

    it('says when it starts loading, once', async () => {
        const onLoadStart = vi.fn();
        const scorer = createSceneScorer({ load: async () => fakeClassifier(), onLoadStart });
        expect(onLoadStart).not.toHaveBeenCalled();
        await scorer.score('a.jpg', 'SEBRING');
        await scorer.score('b.jpg', 'SEBRING');
        expect(onLoadStart).toHaveBeenCalledTimes(1);
    });

    it('gives null quietly when the vision package is not installed', async () => {
        const log = vi.fn();
        const scorer = createSceneScorer({ load: async () => null, log });
        expect(await scorer.score('a.jpg', 'SEBRING')).toBeNull();
        expect(log).not.toHaveBeenCalled();
    });
});

describe('createSceneScorerShowing', () => {
    it('says above the progress bar when CLIP starts loading', async () => {
        const progress = { log: vi.fn() };
        const scorer = createSceneScorerShowing(progress, {
            load: async () => async () => [],
        });
        await scorer.score('a.jpg', 'SEBRING');
        expect(progress.log.mock.calls[0][0]).toContain('Loading the scenic check');
    });
});
