// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { pickBySchedule, buildSchedule } from '../lib/schedule.mjs';

const SCHEDULE = [
    { exportName: 'ROAD_ATLANTA', weekStart: '2026-03-17' },
    { exportName: 'COTA', weekStart: '2026-04-21' },
    { exportName: 'MIAMI_INTERNATIONAL_AUTODROME', weekStart: '2026-04-28' },
    { exportName: 'BATHURST', weekStart: '2026-05-05' },
];

const HOMESTEAD = { exportName: 'HOMESTEAD_MIAMI_ROAD_A', folderName: 'miami-homestead' };
const MIA = {
    exportName: 'MIAMI_INTERNATIONAL_AUTODROME',
    folderName: 'miami-international-autodrome',
};
const candidates = [HOMESTEAD, MIA];

describe('pickBySchedule', () => {
    it('resolves to the candidate scheduled for the current week', () => {
        // Timestamp in MIAMI week (Apr 28–May 5). idx=2 (MIAMI). relevant=[MIAMI, BATHURST].
        // MIA matches; HOMESTEAD does not.
        const result = pickBySchedule(candidates, '2026-04-29T12:00:00Z', SCHEDULE);
        expect(result?.exportName).toBe('MIAMI_INTERNATIONAL_AUTODROME');
    });

    it('resolves to the candidate scheduled for next week', () => {
        // Timestamp in COTA week (Apr 21–28). idx=1 (COTA). relevant=[COTA, MIAMI].
        // MIA matches next week; HOMESTEAD does not appear.
        const result = pickBySchedule(candidates, '2026-04-22T12:00:00Z', SCHEDULE);
        expect(result?.exportName).toBe('MIAMI_INTERNATIONAL_AUTODROME');
    });

    it('returns null when both candidates fall within the two-week window', () => {
        const scheduleWithBoth = [
            { exportName: 'HOMESTEAD_MIAMI_ROAD_A', weekStart: '2026-04-21' },
            { exportName: 'MIAMI_INTERNATIONAL_AUTODROME', weekStart: '2026-04-28' },
        ];
        // Timestamp Apr 22 → idx=0 (HOMESTEAD). relevant=[HOMESTEAD, MIAMI]. Both match.
        const result = pickBySchedule(candidates, '2026-04-22T12:00:00Z', scheduleWithBoth);
        expect(result).toBeNull();
    });

    it('returns null when timestamp is before the season starts', () => {
        const result = pickBySchedule(candidates, '2026-01-01T12:00:00Z', SCHEDULE);
        expect(result).toBeNull();
    });

    it('resolves when timestamp is past the last scheduled week', () => {
        // Only BATHURST remains in the slice; neither candidate matches it, so null.
        const result = pickBySchedule(candidates, '2026-06-01T12:00:00Z', SCHEDULE);
        expect(result).toBeNull();
    });

    it('compares folders when schedule entries carry one', () => {
        // DAYTONA and DAYTONA_ROAD are different exports that share one setups folder.
        const schedule = [
            { exportName: 'DAYTONA_ROAD', folderName: 'daytona', weekStart: '2026-11-03' },
        ];
        const daytona = { exportName: 'DAYTONA', folderName: 'daytona' };
        const wg = { exportName: 'WATKINS_GLEN_BOOT', folderName: 'watkins-glen' };
        expect(pickBySchedule([wg, daytona], '2026-11-07T12:00:00Z', schedule)).toBe(daytona);
    });
});

describe('pickBySchedule with gaps in the schedule', () => {
    const gappy = [
        { exportName: 'ROAD_ATLANTA', weekStart: '2026-03-17' },
        { exportName: 'COTA', weekStart: '2026-04-21' },
    ];
    const ra = { exportName: 'ROAD_ATLANTA', folderName: 'road-atlanta' };
    const cota = { exportName: 'COTA', folderName: 'cota' };

    it('allows an off week after the last listed week (week 13)', () => {
        expect(pickBySchedule([ra, cota], '2026-03-26T12:00:00Z', gappy)).toBe(ra);
    });

    it('does not treat a week from long ago as this week', () => {
        expect(pickBySchedule([ra, cota], '2026-04-05T12:00:00Z', gappy)).toBeNull();
    });

    it('only looks one week ahead for next week', () => {
        expect(pickBySchedule([ra, cota], '2026-04-10T12:00:00Z', gappy)).toBeNull();
        expect(pickBySchedule([ra, cota], '2026-04-16T12:00:00Z', gappy)).toBe(cota);
    });
});

describe('buildSchedule', () => {
    const schedule = buildSchedule();
    const on = (weekStart) =>
        schedule.filter((e) => e.weekStart === weekStart).map((e) => e.exportName);

    it('includes past seasons from broadcasts.ts, one week per listed track', () => {
        // 26S3 started 2026-06-16: Phillip Island, then Silverstone Historic.
        expect(on('2026-06-16')).toEqual(['PHILLIP_ISLAND']);
        expect(on('2026-06-23')).toEqual(['SILVERSTONE_2008_HISTORICAL_GP']);
        // 26S1 week 3 was the Mexico City National Historic layout.
        expect(on('2025-12-30')).toEqual(['HERMANOS_RODRIGUEZ_NATIONAL_HISTORIC']);
    });

    it('includes the current season from season-setups.ts', () => {
        expect(on('2026-12-15')).toEqual(['VIR']);
    });

    it('has one entry per week, sorted', () => {
        const weeks = schedule.map((e) => e.weekStart);
        expect(new Set(weeks).size).toBe(weeks.length);
        expect([...weeks].sort()).toEqual(weeks);
    });
});
