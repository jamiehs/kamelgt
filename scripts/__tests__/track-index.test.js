// @vitest-environment node
import { describe, it, expect, beforeAll } from 'vitest';
import { buildTrackIndex } from '../lib/track-index.mjs';

// These tests run against the real track-data.js — they are integration tests.
// If a track is renamed or removed, update the expected folderName accordingly.

let index;

beforeAll(async () => {
    index = await buildTrackIndex();
});

describe('buildTrackIndex', () => {
    it('resolves exact short name', () => {
        const result = index.resolve('barber');
        expect(result?.folderName).toBe('barber');
    });

    it('resolves by alternateTitle word (Bathurst = Mount Panorama)', () => {
        const result = index.resolve('panorama');
        expect(result?.folderName).toBe('bathurst');
    });

    it('resolves COTA by abbreviation', () => {
        const result = index.resolve('cota');
        expect(result?.folderName).toBe('cota');
    });

    it('resolves COTA by alternateTitle word', () => {
        const result = index.resolve('americas');
        expect(result?.folderName).toBe('cota');
    });

    it('resolves by partial name prefix', () => {
        const result = index.resolve('snett');
        expect(result?.exportName).toContain('SNETTERTON');
    });

    it('resolves by alternateTitle fragment (Rodriguez)', () => {
        const result = index.resolve('rodriguez');
        expect(result?.exportName).toContain('HERMANOS_RODRIGUEZ');
    });

    it('resolves fuji', () => {
        const result = index.resolve('fuji');
        expect(result?.exportName).toContain('FUJI');
    });

    it('returns null for gibberish', () => {
        expect(index.resolve('xyzqwerty123')).toBeNull();
    });

    it('returns null for empty string', () => {
        expect(index.resolve('')).toBeNull();
    });

    it('returns null for null', () => {
        expect(index.resolve(null)).toBeNull();
    });

    it('every resolved result has a folderName', () => {
        const result = index.resolve('imola');
        expect(result?.folderName).toBeTruthy();
    });

    it('resolve("miami") returns mia (Miami International Autodrome)', () => {
        expect(index.resolve('miami')?.folderName).toBe('mia');
    });

    it('resolve("homestead") returns homestead', () => {
        expect(index.resolve('homestead')?.folderName).toBe('homestead');
    });

    it('resolve("mia") returns mia (Miami International Autodrome)', () => {
        expect(index.resolve('mia')?.folderName).toBe('mia');
    });
});

describe('resolveAll', () => {
    it('resolveAll("miami") resolves unambiguously to mia — "homestead" is the separate track\'s own name', () => {
        const results = index.resolveAll('miami');
        const folders = results.map((r) => r.folderName);
        expect(folders).toEqual(['mia']);
    });

    it('resolveAll("homestead") returns only homestead', () => {
        const results = index.resolveAll('homestead');
        expect(results).toHaveLength(1);
        expect(results[0].folderName).toBe('homestead');
    });

    it('resolveAll returns empty array for gibberish', () => {
        expect(index.resolveAll('xyzqwerty123')).toEqual([]);
    });

    it('resolveAll returns empty array for null', () => {
        expect(index.resolveAll(null)).toEqual([]);
    });

    it('resolveAll returns empty array for empty string', () => {
        expect(index.resolveAll('')).toEqual([]);
    });

    it('resolveAll returns single-element array for exact-substring match', () => {
        // 'barbermotorsportspark' contains 'barber' — exact-substring pass fires
        const results = index.resolveAll('barbermotorsportspark');
        expect(results).toHaveLength(1);
        expect(results[0].folderName).toBe('barber');
    });
});

describe('exact compact names', () => {
    // A query that equals a track's title, alias or folder once spaces and
    // punctuation are removed wins outright, before any fuzzy matching.
    it.each([
        ['roadatlanta', 'ROAD_ATLANTA'],
        ['ratlanta', 'ROAD_ATLANTA'],
        ['atlantaroval', 'ATLANTA_2008_ROAD'],
        ['echopark', 'ATLANTA_2008_ROAD'],
        ['roadam', 'ROAD_AMERICA'],
        ['ramerica', 'ROAD_AMERICA'],
        ['ratl', 'ROAD_ATLANTA'],
        ['wg', 'WATKINS_GLEN_BOOT'],
    ])('resolves %s to %s', (query, exportName) => {
        expect(index.resolveAll(query).map((h) => h.exportName)).toEqual([exportName]);
    });
});

describe('folderFor', () => {
    it('gives tracks that share setups the same folder', () => {
        expect(index.folderFor('DAYTONA_ROAD')).toBe(index.folderFor('DAYTONA'));
    });

    it('returns null for an unknown export', () => {
        expect(index.folderFor('NOT_A_TRACK')).toBeNull();
    });
});
