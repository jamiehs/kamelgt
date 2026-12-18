import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SEASON_SETUPS_PATH = path.resolve(__dirname, '../../src/data/season-setups.ts');
const BROADCASTS_PATH = path.resolve(__dirname, '../../src/data/broadcasts.ts');

const DAY = 24 * 60 * 60 * 1000;

function addDays(isoDate, days) {
    return new Date(Date.parse(isoDate + 'T00:00:00Z') + days * DAY).toISOString().slice(0, 10);
}

// The current season: season-setups.ts lists each week's track and start date.
function parseSeasonSetups(content) {
    const weeks = [];
    const re = /\.\.\.\s*tracks\.(\w+)[\s\S]*?weekStart:\s*['"](\d{4}-\d{2}-\d{2})['"]/g;
    let m;
    while ((m = re.exec(content)) !== null) {
        weeks.push({ exportName: m[1], weekStart: m[2] });
    }
    return weeks;
}

// Past seasons: broadcasts.ts lists every season's start date and its tracks
// in race order, one per week.
function parseBroadcasts(content) {
    const weeks = [];
    for (const season of content.split(/\n\s*id:\s*['"]/).slice(1)) {
        const start = season.match(/startDate:\s*['"](\d{4}-\d{2}-\d{2})['"]/)?.[1];
        if (!start) continue;
        [...season.matchAll(/\.\.\.\s*tracks\.(\w+)/g)].forEach((m, i) => {
            weeks.push({ exportName: m[1], weekStart: addDays(start, i * 7) });
        });
    }
    return weeks;
}

// Every week we know of, oldest first: past seasons from broadcasts.ts, with
// season-setups.ts taking precedence for the weeks it covers.
function buildSchedule() {
    const current = parseSeasonSetups(readFileSync(SEASON_SETUPS_PATH, 'utf8'));
    if (current.length === 0) {
        throw new Error(
            `buildSchedule: no entries parsed from ${SEASON_SETUPS_PATH} — check file format`,
        );
    }
    const byWeek = new Map();
    for (const w of parseBroadcasts(readFileSync(BROADCASTS_PATH, 'utf8'))) {
        byWeek.set(w.weekStart, w);
    }
    for (const w of current) byWeek.set(w.weekStart, w);
    return [...byWeek.values()].sort((a, b) => a.weekStart.localeCompare(b.weekStart));
}

// Picks the one candidate raced this week or next week, or returns null.
// timestamp: ISO 8601 string.
//
// "This week" is the latest week starting on or before the timestamp, as
// long as it started under two weeks ago (a season's off week 13 still
// counts as the last raced week). "Next week" is the following entry if it
// starts within seven days, since people post setups a few days early.
function pickBySchedule(candidates, timestamp, schedule) {
    const t = Date.parse(timestamp);
    const startOf = (e) => Date.parse(e.weekStart + 'T00:00:00Z');
    const idx = schedule.findLastIndex((e) => startOf(e) <= t);

    const relevant = [];
    if (idx !== -1 && t - startOf(schedule[idx]) < 14 * DAY) relevant.push(schedule[idx]);
    const next = schedule[idx + 1];
    if (next && startOf(next) - t <= 7 * DAY) relevant.push(next);
    if (relevant.length === 0) return null;

    // Compare folders when the schedule has them: tracks that share setups
    // (e.g. DAYTONA and DAYTONA_ROAD) are different exports but one folder.
    const matches = candidates.filter((c) =>
        relevant.some((e) =>
            e.folderName && c.folderName
                ? e.folderName === c.folderName
                : e.exportName === c.exportName,
        ),
    );
    return matches.length === 1 ? matches[0] : null;
}

export { buildSchedule, pickBySchedule };
