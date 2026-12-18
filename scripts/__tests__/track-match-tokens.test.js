// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { isTrackCandidateToken } from '../lib/track-match-tokens.mjs';

describe('isTrackCandidateToken', () => {
    it('rejects car/series identifier words that fuzzy-collide with real tracks', () => {
        // "audi" fuzzy-matches Mosport, "nissan" fuzzy-matches Sandown/Misano
        // in track-index.mjs's Fuse search — confirmed live 2026-09-30 when
        // "JdelOlmo_Audi_Barcelona_25S4A.sto" got misfiled into Mosport.
        expect(isTrackCandidateToken('audi')).toBe(false);
        expect(isTrackCandidateToken('nissan')).toBe(false);
        expect(isTrackCandidateToken('gto')).toBe(false);
        expect(isTrackCandidateToken('a90')).toBe(false);
    });

    it('is case-insensitive for car/series words', () => {
        expect(isTrackCandidateToken('Audi')).toBe(false);
        expect(isTrackCandidateToken('NISSAN')).toBe(false);
    });

    it('rejects qual/race markers (delegates to classifyToken)', () => {
        expect(isTrackCandidateToken('quali')).toBe(false);
        expect(isTrackCandidateToken('r2b')).toBe(false);
    });

    it('rejects tokens shorter than 3 chars and purely numeric tokens', () => {
        expect(isTrackCandidateToken('ab')).toBe(false);
        expect(isTrackCandidateToken('123')).toBe(false);
    });

    it('rejects Nissan car words used in filenames (NGTP, NZXT)', () => {
        // "NGTP" fuzzy-matched Donington, so every F122_NGTP_<Track> file
        // (Ferran Grau) resolved to Donington before its real track name.
        expect(isTrackCandidateToken('NGTP')).toBe(false);
        expect(isTrackCandidateToken('NZXT')).toBe(false);
    });

    it('rejects layout and filler words that only name a track by accident', () => {
        // "National" is unique to Hermanos Rodríguez National Historic, and
        // "out" to Oulton Park "Intl w/out Hislop", but in a filename they
        // describe a layout ("Donington_National") or are noise.
        for (const word of ['National', 'Historic', 'Full', 'out', 'Outer', 'Sprint', 'Combined']) {
            expect(isTrackCandidateToken(word)).toBe(false);
        }
    });

    it('accepts plausible track-name tokens', () => {
        expect(isTrackCandidateToken('Barcelona')).toBe(true);
        expect(isTrackCandidateToken('Mosport')).toBe(true);
        expect(isTrackCandidateToken('silvoHistoric')).toBe(true);
        expect(isTrackCandidateToken('JdelOlmo')).toBe(true);
    });
});
