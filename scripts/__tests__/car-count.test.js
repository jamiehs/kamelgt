// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import { countedCars, carStats, carFailure, carFill } from '../lib/car-count.mjs';

const fixture = JSON.parse(
    readFileSync(
        path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures/car-detections.json'),
        'utf8',
    ),
);

function det(label, score, xmin, ymin, xmax, ymax) {
    return { label, score, box: { xmin, ymin, xmax, ymax } };
}

describe('countedCars', () => {
    it('ignores non-vehicle labels and scores below 0.5', () => {
        const found = countedCars([
            det('person', 0.99, 0.3, 0.3, 0.5, 0.6),
            det('car', 0.49, 0.5, 0.5, 0.7, 0.7),
        ]);
        expect(found).toHaveLength(0);
    });

    it('counts train, truck and boat as cars', () => {
        const found = countedCars([
            det('train', 0.9, 0.1, 0.4, 0.3, 0.6),
            det('truck', 0.9, 0.4, 0.4, 0.6, 0.6),
            det('boat', 0.9, 0.7, 0.4, 0.9, 0.6),
        ]);
        expect(found).toHaveLength(3);
    });

    it('merges a car and truck box on the same car', () => {
        const found = countedCars([
            det('car', 0.9, 0.3, 0.3, 0.6, 0.6),
            det('truck', 0.7, 0.31, 0.31, 0.6, 0.62),
        ]);
        expect(found).toHaveLength(1);
        expect(found[0].label).toBe('car');
    });

    it('keeps two side-by-side cars', () => {
        const found = countedCars([
            det('car', 0.9, 0.2, 0.4, 0.5, 0.7),
            det('car', 0.9, 0.45, 0.4, 0.75, 0.7),
        ]);
        expect(found).toHaveLength(2);
    });

    it('ignores a box in the logo corner', () => {
        expect(countedCars([det('car', 0.9, 0.02, 0.02, 0.2, 0.15)])).toHaveLength(0);
    });

    it('keeps a box that pokes out of the logo corner', () => {
        expect(countedCars([det('car', 0.9, 0.02, 0.02, 0.3, 0.15)])).toHaveLength(1);
    });

    it('ignores a box over 90% of the frame', () => {
        expect(countedCars([det('car', 0.9, 0, 0, 0.98, 0.97)])).toHaveLength(0);
    });

    it('gives the counts the experiment recorded for real frames', () => {
        for (const [id, { expectedCount, detections }] of Object.entries(fixture)) {
            expect([id, countedCars(detections).length]).toEqual([id, expectedCount]);
        }
    });
});

describe('carStats', () => {
    it('marks the largest box cut when it is within 1% of an edge', () => {
        const stats = carStats([
            det('car', 0.9, 0.5, 0.3, 0.995, 0.8),
            det('car', 0.9, 0.1, 0.4, 0.2, 0.5),
        ]);
        expect(stats.count).toBe(2);
        expect(stats.largestShare).toBeCloseTo(0.495 * 0.5);
        expect(stats.largestCut).toBe(true);
    });

    it('does not mark a car clear of the edges', () => {
        const stats = carStats([det('car', 0.9, 0.3, 0.3, 0.6, 0.6)]);
        expect(stats.largestCut).toBe(false);
    });

    it('gives zeros when there are no cars', () => {
        expect(carStats([])).toEqual({ count: 0, largestShare: 0, largestCut: false, fill: 0 });
    });
});

describe('carFailure', () => {
    const none = { count: 0, largestShare: 0, largestCut: false };
    const one = { count: 1, largestShare: 0.1, largestCut: false };

    it('fails no cars on empty and lonely', () => {
        expect(carFailure(none, 'empty')).toBe('no-cars');
        expect(carFailure(none, 'lonely')).toBe('no-cars');
    });

    it('passes one car on empty but fails it on lonely', () => {
        expect(carFailure(one, 'empty')).toBeNull();
        expect(carFailure(one, 'lonely')).toBe('one-car');
    });

    it('never fails on off', () => {
        expect(carFailure(none, 'off')).toBeNull();
    });

    it('never fails without stats (no detector)', () => {
        expect(carFailure(null, 'lonely')).toBeNull();
    });
});

describe('carFill', () => {
    it('fills with cars of at least 0.2 %, each capped at 2 %', () => {
        // areas: 0.001 (ignored), 0.004, 0.04 (capped to 0.02)
        const fill = carFill([
            det('car', 0.9, 0.5, 0.5, 0.6, 0.51),
            det('car', 0.9, 0.3, 0.3, 0.34, 0.4),
            det('car', 0.9, 0.6, 0.6, 0.7, 1.0),
        ]);
        expect(fill).toBeCloseTo(0.024);
    });

    it('is 0 with no cars', () => {
        expect(carFill([])).toBe(0);
    });

    it('is reported by carStats', () => {
        expect(carStats([det('car', 0.9, 0.3, 0.3, 0.34, 0.4)]).fill).toBeCloseTo(0.004);
        expect(carStats([]).fill).toBe(0);
    });
});
