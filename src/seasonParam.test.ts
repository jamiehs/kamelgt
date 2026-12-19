import { seasonFromSearch, searchWithSeason } from './seasonParam';

const IDS = ['26S3', '26S4', '27S1'];
const CURRENT = '27S1';

describe('seasonFromSearch', () => {
    it('uses the season named in the URL', () => {
        expect(seasonFromSearch('?season=26S3', IDS, CURRENT)).toBe('26S3');
    });

    it('ignores the case of the season', () => {
        expect(seasonFromSearch('?season=26s4', IDS, CURRENT)).toBe('26S4');
    });

    it('falls back to the current season when there is none', () => {
        expect(seasonFromSearch('', IDS, CURRENT)).toBe(CURRENT);
        expect(seasonFromSearch('?date=2026-05-05', IDS, CURRENT)).toBe(CURRENT);
    });

    it('falls back to the current season for an unknown one', () => {
        expect(seasonFromSearch('?season=19S9', IDS, CURRENT)).toBe(CURRENT);
        expect(seasonFromSearch('?season=', IDS, CURRENT)).toBe(CURRENT);
    });
});

describe('searchWithSeason', () => {
    it('adds the season to an empty query', () => {
        expect(searchWithSeason('', '26S3', CURRENT)).toBe('?season=26S3');
    });

    it('replaces an earlier season', () => {
        expect(searchWithSeason('?season=26S3', '26S4', CURRENT)).toBe('?season=26S4');
    });

    it('removes the parameter for the current season', () => {
        expect(searchWithSeason('?season=26S3', CURRENT, CURRENT)).toBe('');
    });

    it('keeps other parameters', () => {
        expect(searchWithSeason('?date=2026-05-05&all_setups', '26S3', CURRENT)).toBe(
            '?date=2026-05-05&all_setups&season=26S3',
        );
        expect(searchWithSeason('?season=26S3&date=2026-05-05', CURRENT, CURRENT)).toBe(
            '?date=2026-05-05',
        );
    });
});
