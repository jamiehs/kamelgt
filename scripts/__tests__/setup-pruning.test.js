// @vitest-environment node
import { describe, it, expect } from 'vitest';
import {
    recencyKey,
    compareRecency,
    selectKeepers,
    seasonFromDate,
} from '../lib/setup-pruning.mjs';

describe('seasonFromDate', () => {
    it.each([
        ['2026-01-25T12:00:00Z', 20261],
        ['2026-03-12T12:00:00Z', 20262],
        ['2026-07-01T12:00:00Z', 20263],
        ['2026-11-11T12:00:00Z', 20264],
        ['2026-12-15T12:00:00Z', 20271], // a new year's S1 starts in mid-December
    ])('%s is season %i', (timestamp, key) => {
        expect(seasonFromDate(timestamp)).toBe(key);
    });

    it('returns null without a usable date', () => {
        expect(seasonFromDate(null)).toBeNull();
        expect(seasonFromDate('not a date')).toBeNull();
    });
});

describe('recencyKey / compareRecency', () => {
    it('uses the season in the filename when there is one', () => {
        expect(recencyKey('maf_sebring_23s3_r.sto', '2025-09-15T00:00:00Z').season).toBe(20233);
    });

    it('uses the upload season when the filename has none', () => {
        expect(recencyKey('Suzuka_2026.sto', '2026-11-11T00:00:00Z').season).toBe(20264);
    });

    it('ranks a recent upload without a season above an older labelled setup', () => {
        // Real 26S4 Suzuka: Noodleguitar's Suzuka_2026.sto (Nov 2026) was
        // dropped in favour of 23S1/23S4 setups when labelled seasons always
        // outranked upload dates.
        const fresh = { filename: 'Suzuka_2026.sto', timestamp: '2026-11-11T00:00:00Z' };
        const old = { filename: 'A90_Suzuka_23S4_Y_Gijsen_R.sto', timestamp: null };
        expect(compareRecency(fresh, old)).toBeLessThan(0);
    });

    it('still ranks an old labelled setup by its label, not by when it was re-posted', () => {
        const reposted = { filename: 'maf_sebring_23s3_r.sto', timestamp: '2025-09-15T00:00:00Z' };
        const newer = { filename: 'Daytona4.4buena.sto', timestamp: '2026-01-25T00:00:00Z' };
        expect(compareRecency(newer, reposted)).toBeLessThan(0);
    });

    it('breaks a same-season tie by upload date', () => {
        const a = { filename: 'maf_x_26s4_r0.sto', timestamp: '2026-09-20T00:00:00Z' };
        const b = { filename: 'other_26S4_R.sto', timestamp: '2026-11-20T00:00:00Z' };
        expect(compareRecency(b, a)).toBeLessThan(0);
    });

    it('ranks lowest when neither season nor timestamp is available', () => {
        const unknown = { filename: 'mystery.sto', timestamp: null };
        const known = { filename: 'maf_x_21s1_r0.sto', timestamp: null };
        expect(compareRecency(known, unknown)).toBeLessThan(0);
    });
});

describe('selectKeepers', () => {
    it('keeps everything when candidates fit within maxCount', () => {
        const candidates = [
            { key: 'a', filename: 'maf_x_26s4_r0.sto', timestamp: null },
            { key: 'b', filename: 'maf_x_25s3_r0.sto', timestamp: null },
        ];
        const { keepKeys, dropKeys } = selectKeepers(candidates, 4);
        expect(keepKeys).toEqual(new Set(['a', 'b']));
        expect(dropKeys.size).toBe(0);
    });

    it('keeps the most recent maxCount by season, regardless of existing-vs-new source', () => {
        // Mirrors the real Mosport/Summit Point situation: existing entries
        // and newly-downloaded ones are ranked as one pool by season.
        const candidates = [
            { key: 'existing-23s3', filename: 'A90_Mosport_23S3_R.sto', timestamp: null },
            { key: 'existing-22s3-a', filename: 'ctmp-22S3-Marc-r1.sto', timestamp: null },
            { key: 'existing-22s3-b', filename: 'ctmp-22S3-r4.sto', timestamp: null },
            { key: 'existing-21s4', filename: 'mosport-21S4-r4.sto', timestamp: null },
            { key: 'new-25s3', filename: 'A90_Mosport__25S3_R.sto', timestamp: null },
            { key: 'new-26s4-a', filename: 'asc_mosport_26s4_r1b.sto', timestamp: null },
            { key: 'new-26s4-b', filename: 'maf_mosport_26s4_r0.sto', timestamp: null },
        ];
        const { keepKeys, dropKeys } = selectKeepers(candidates, 4);
        expect(keepKeys).toEqual(
            new Set(['new-26s4-a', 'new-26s4-b', 'new-25s3', 'existing-23s3']),
        );
        expect(dropKeys).toEqual(new Set(['existing-22s3-a', 'existing-22s3-b', 'existing-21s4']));
    });

    it('regression: does not drop a recent existing entry in favor of an older new one', () => {
        // The actual Summit Point near-miss: "accept suggestions" used to
        // discard an existing 26S3 (last-season) setup to make room for a
        // newly-downloaded 21S2 (2021) one, purely because it only ever
        // pruned from "existing" and kept 100% of "new" unconditionally.
        const candidates = [
            { key: 'existing-26s3', filename: 'maf_summit_26s3_r0.sto', timestamp: null },
            {
                key: 'existing-22s4-a',
                filename: 'A90 - 22S4 - SummitPoint - J Del Olmo - R.sto',
                timestamp: null,
            },
            {
                key: 'existing-22s4-b',
                filename: 'A90 - 22S4 - SummitPoint - M Olle - R.sto',
                timestamp: null,
            },
            { key: 'existing-21s4', filename: 'summit-21S4-r2.sto', timestamp: null },
            { key: 'new-21s2', filename: 'A90_SummitPoint_21S2_Y_Gijsen_R.sto', timestamp: null },
            { key: 'new-25s2', filename: 'A90_SummitPoint_25S2_Y_Gijsen_R.sto', timestamp: null },
            { key: 'new-25s2-b', filename: 'maf_summit_25s2_r1.sto', timestamp: null },
        ];
        const { keepKeys, dropKeys } = selectKeepers(candidates, 4);
        expect(keepKeys.has('existing-26s3')).toBe(true);
        expect(dropKeys.has('new-21s2')).toBe(true);
    });

    it('unknown-signal candidates are dropped before known-recent ones when over the cap', () => {
        const candidates = [
            { key: 'known', filename: 'maf_x_26s4_r0.sto', timestamp: null },
            { key: 'unknown', filename: 'mystery.sto', timestamp: null },
        ];
        const { keepKeys, dropKeys } = selectKeepers(candidates, 1);
        expect(keepKeys).toEqual(new Set(['known']));
        expect(dropKeys).toEqual(new Set(['unknown']));
    });

    it('breaks exact ties by input order (stable sort)', () => {
        const candidates = [
            { key: 'first', filename: 'mystery1.sto', timestamp: null },
            { key: 'second', filename: 'mystery2.sto', timestamp: null },
        ];
        const { keepKeys } = selectKeepers(candidates, 1);
        expect(keepKeys).toEqual(new Set(['first']));
    });
});
