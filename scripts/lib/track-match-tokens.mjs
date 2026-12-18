import { classifyToken } from './parse-filename.mjs';

// Car/series identifier words: never a track name, but short ones can
// spuriously fuzzy-match a real track in track-index.mjs's Fuse search
// (e.g. "audi" fuzzy-matches "Mosport", "nissan" fuzzy-matches "Sandown"/
// "Misano"). Excluded from track-name candidates for the same reason
// qual/race markers are excluded via classifyToken.
const CAR_TOKENS = new Set(['audi', 'a90', 'gto', 'nissan', 'gtp', 'ngtp', 'zxt', 'nzxt', 'gsrc']);

// Layout and filler words. Some appear in only one track's title or alias
// ("National" in Hermanos Rodríguez National Historic, "out" in Oulton Park
// "Intl w/out Hislop", "Full" fuzzy-matches Red Bull Ring), but in a filename
// they describe a layout or are noise, never which track it is.
const NON_TRACK_WORDS = new Set([
    'national',
    'historic',
    'historical',
    'grand',
    'prix',
    'full',
    'outer',
    'inner',
    'short',
    'long',
    'oval',
    'road',
    'club',
    'sprint',
    'endurance',
    'combined',
    'international',
    'intl',
    'circuit',
    'park',
    'raceway',
    'speedway',
    'classic',
    'boot',
    'chicane',
    'without',
    'with',
    'out',
    'the',
    'and',
    'wet',
    'dry',
    'rain',
    'tire',
    'tires',
    'tyre',
    'tyres',
]);

// Whether a filename token could plausibly identify a track — as opposed to
// setup type (qual/race), car/series identity, or noise too short/numeric
// to be useful. Used to filter tokens before trying them against the track
// index, so generic vocabulary never gets a chance to fuzzy-match a track.
function isTrackCandidateToken(token) {
    if (token.length < 3) return false;
    if (/^\d+$/.test(token)) return false;
    if (classifyToken(token)) return false;
    if (CAR_TOKENS.has(token.toLowerCase())) return false;
    if (NON_TRACK_WORDS.has(token.toLowerCase())) return false;
    return true;
}

export { isTrackCandidateToken, CAR_TOKENS, NON_TRACK_WORDS };
