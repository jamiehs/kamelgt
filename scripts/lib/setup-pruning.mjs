import { seasonSortKey, seasonFromDate } from './parse-filename.mjs';

// How recent a race setup is, for ranking existing and newly-downloaded
// candidates together:
//   season: the season embedded in the filename (e.g. "26S4") when there is
//           one, since that says when the setup was built (car balance
//           changes between seasons); otherwise the season it was uploaded
//           to Discord in. One scale, so a setup posted last month without a
//           season in its name isn't outranked by one labelled 23S1.
//   ms:     the upload time, to break ties within a season.
// Neither signal: season null, ranked lowest.
function recencyKey(filename, timestamp) {
    const fromName = seasonSortKey(filename);
    const ms = timestamp ? Date.parse(timestamp) : NaN;
    return {
        season: fromName !== Infinity ? fromName : seasonFromDate(timestamp),
        ms: Number.isNaN(ms) ? 0 : ms,
    };
}

// Most recent first. Unknown season last; within a season, newer upload first.
function compareRecency(a, b) {
    const ka = recencyKey(a.filename, a.timestamp);
    const kb = recencyKey(b.filename, b.timestamp);
    if (ka.season !== kb.season) {
        if (ka.season === null) return 1;
        if (kb.season === null) return -1;
        return kb.season - ka.season;
    }
    return kb.ms - ka.ms;
}

// candidates: Array<{ key: string, filename: string, timestamp: string|null }>
// Ranks all candidates together — regardless of whether they're already in
// track-data.js or newly downloaded — and keeps the maxCount most recent.
// Ties keep their original input order (stable sort).
// Returns { keepKeys: Set<string>, dropKeys: Set<string> }.
function selectKeepers(candidates, maxCount) {
    const ordered = [...candidates].sort(compareRecency);
    const keepKeys = new Set(ordered.slice(0, maxCount).map((c) => c.key));
    const dropKeys = new Set(ordered.slice(maxCount).map((c) => c.key));
    return { keepKeys, dropKeys };
}

export { recencyKey, seasonFromDate, compareRecency, selectKeepers };
