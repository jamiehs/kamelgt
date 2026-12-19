// @vitest-environment node
import { describe, it, expect } from 'vitest';
import {
    SCENIC_LINE,
    SCENIC_LABELS,
    OTHER_LABELS,
    signName,
    sceneLabels,
    scenicScore,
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
