import { readFileSync, writeFileSync, readdirSync, renameSync, unlinkSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

import { discoverNewSetups } from './lib/git-discover.mjs';
import { readMeta } from './lib/meta.mjs';
import { buildFolderMap, findExportByFolderPrefix } from './lib/track-map.mjs';
import { pairSetups, getStem, detectType, looseKey } from './lib/parse-filename.mjs';
import { selectKeepers } from './lib/setup-pruning.mjs';
import {
    formatEntry,
    insertEntries,
    removeEntry,
    isReferenced,
    appendNewExport,
    addSetupsToExport,
    hasSetupsBlock,
} from './lib/write-track-data.mjs';
import { prompt } from './lib/prompt.mjs';
import { exitWithHelpIfAsked } from './lib/help.mjs';

exitWithHelpIfAsked({
    command: 'npm run sync-setups --',
    args: '[track] [options]',
    summary:
        'Registers .sto setups in src/data/track-data.js. Without a track: the new files in\n' +
        'public/setups/ (not yet tracked by git). fetch-setups runs this for you.',
    options: [
        {
            flag: '<track>',
            text: 'Register every file in public/setups/*/<track>/, tracked or not.',
            example: 'barber',
        },
        {
            flag: '--export=<name>',
            text: "With <track>: the track-data export to use when the folder name doesn't match.",
            example: '--export=ROAD_ATLANTA',
        },
        { flag: 'help, --help, -h', text: 'Show this help.' },
    ],
    examples: ['npm run sync-setups', 'npm run sync-setups barber'],
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');
const TRACK_DATA_PATH = path.join(PROJECT_ROOT, 'src/data/track-data.js');
const CARS = ['audi90gto', 'nissangtpzxt'];
const MAX_SETUPS = 4;

const filenameFromPath = (p) => p.split('/').pop();
const isQual = (e) => e.comment === 'Qualifying setup';

// flaggedExisting/flaggedNewRaces: Sets of filenames the recency ranking
// (selectKeepers) picked to drop — shown as REMOVE?/ADD? rather than
// applied outright, since the pruning decision hasn't happened yet.
function printPreview(car, track, pairs, existing, flaggedExisting, flaggedNewRaces) {
    const newRaceCount = pairs.reduce((n, p) => n + (p.race ? 1 : 0), 0);
    const existingRaceCount = existing.filter((e) => !isQual(e)).length;
    const total = existingRaceCount + newRaceCount;
    const pruneNote =
        total > MAX_SETUPS
            ? `  ⚠  ${total} race setups after additions (max ${MAX_SETUPS} suggested)`
            : '';
    console.log(`\n${car} / ${track}${pruneNote}`);

    for (const pair of pairs) {
        const raceFlagged = pair.race && flaggedNewRaces.has(pair.race);
        const label = raceFlagged ? 'ADD?  ' : 'ADD:  ';
        const dropTag = raceFlagged
            ? ' [older than existing keepers — dropped if pruning applied]'
            : '';
        if (pair.qual) {
            const flag = pair.ambiguous ? ' [AMBIGUOUS — defaulting to qual]' : ' [QUAL]';
            console.log(`  ${label}${pair.qual}${flag}${dropTag}`);
        }
        if (pair.race) {
            const flag = pair.ambiguous ? ' [AMBIGUOUS — defaulting to race]' : '';
            console.log(`  ${label}${pair.race}${flag}${dropTag}`);
        }
    }

    const incomingHasQual = pairs.some((p) => p.qual);
    for (const entry of existing) {
        const filename = filenameFromPath(entry.file);
        const qualTag = isQual(entry) ? ' [QUAL]' : '';
        let willRemove = flaggedExisting.has(filename);
        if (!willRemove && incomingHasQual && isQual(entry)) {
            const qualStem = getStem(filename);
            const qualLoose = looseKey(filename);
            willRemove = [...flaggedExisting].some(
                (r) => getStem(r) === qualStem || (qualLoose && looseKey(r) === qualLoose),
            );
        }
        console.log(`  ${willRemove ? 'REMOVE?' : 'KEEP:  '} ${filename}${qualTag}`);
    }
}

// flagged: { existing: string[], newRaces: string[] } — filenames the
// recency ranking picked to drop. Returns the same shape, narrowed to the
// user's confirmed choice: skip (keep everything, on either side), accept
// (drop everything flagged), or interactive (review each one).
async function getPruningDecision(flagged) {
    const total = flagged.existing.length + flagged.newRaces.length;
    if (total === 0) return { existing: [], newRaces: [] };

    console.log(`\n  Pruning options:`);
    console.log(`    [s] Skip pruning — keep everything`);
    console.log(`    [a] Accept suggestions — drop ${total} older entry(s)`);
    console.log(`    [i] Interactive — review each flagged setup`);

    const choice = (await prompt('  Choice [s/a/i]: ')).toLowerCase();

    if (choice === 'a') {
        return flagged;
    }

    if (choice === 'i') {
        const confirmed = { existing: [], newRaces: [] };
        for (const filename of flagged.existing) {
            const answer = await prompt(`  Remove existing ${filename}? (y/N) `);
            if (answer.toLowerCase() === 'y') confirmed.existing.push(filename);
        }
        for (const filename of flagged.newRaces) {
            const answer = await prompt(`  Skip adding ${filename}? (y/N) `);
            if (answer.toLowerCase() === 'y') confirmed.newRaces.push(filename);
        }
        return confirmed;
    }

    return { existing: [], newRaces: [] };
}

async function handleNewTrack(car, track, pairs, content) {
    console.log(`\nNew track detected in public/setups/${car}/${track}/`);
    const existing = await prompt(
        '  Enter existing export name to link (or press enter to create new): ',
    );

    let exportName, title;
    if (existing) {
        exportName = existing.trim();
        title = null;
        console.log(`  → Linking to existing export ${exportName}`);
    } else {
        title = await prompt('  Enter track title: ');
        exportName = title
            .toUpperCase()
            .replace(/[^A-Z0-9]+/g, '_')
            .replace(/^_+|_+$/g, '');
        console.log(`  → Creating export ${exportName}`);
        console.log(`  → Remember to add it to season-setups.js manually`);
    }

    const entries = Object.fromEntries(CARS.map((c) => [c, []]));
    for (const pair of pairs) {
        if (pair.qual) entries[car].push({ filename: pair.qual, isQual: true });
        if (pair.race) entries[car].push({ filename: pair.race, isQual: false });
    }

    if (title === null) {
        // Link to existing export: insert entries using the actual folder on disk
        const entryStrings = [];
        for (const pair of pairs) {
            if (pair.qual) entryStrings.push(formatEntry(track, pair.qual, true));
            if (pair.race) entryStrings.push(formatEntry(track, pair.race, false));
        }
        return insertEntries(content, exportName, car, entryStrings);
    }

    return appendNewExport(content, exportName, title, track, entries);
}

// --- Discovery ---

function scanTrackFolder(track) {
    const found = [];
    for (const car of CARS) {
        const dir = path.join(PROJECT_ROOT, 'public/setups', car, track);
        let files;
        try {
            files = readdirSync(dir);
        } catch {
            continue;
        }
        for (const filename of files) {
            if (filename.endsWith('.sto')) found.push({ car, track, filename });
        }
    }
    return found;
}

// --- Main ---

const argv = process.argv.slice(2);
const targetTrack = argv.find((a) => !a.startsWith('--')) ?? null;
const exportHint = argv.find((a) => a.startsWith('--export='))?.split('=')[1] ?? null;
let newSetups;

if (targetTrack) {
    newSetups = scanTrackFolder(targetTrack);
    if (newSetups.length === 0) {
        console.log(`No .sto files found in public/setups/*/${targetTrack}/`);
        process.exit(0);
    }
    console.log(`Seeding mode: found ${newSetups.length} file(s) in "${targetTrack}"`);
} else {
    newSetups = discoverNewSetups(PROJECT_ROOT);
    if (newSetups.length === 0) {
        console.log(
            'No new setup files found. (All .sto files in public/setups/ are already tracked by git.)',
        );
        process.exit(0);
    }
    console.log(`Found ${newSetups.length} new setup file(s).`);
}

const trackDataContent = readFileSync(TRACK_DATA_PATH, 'utf8');
const { folderToExport, sharedExports, allExports } = buildFolderMap(trackDataContent);
const trackData = await import(TRACK_DATA_PATH);

// Group by car + track
const groups = new Map();
for (const setup of newSetups) {
    const key = `${setup.car}|${setup.track}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(setup);
}

let currentContent = trackDataContent;
let anyChanges = false;

for (const [key, rawSetups] of groups) {
    const [car, track] = key.split('|');
    const exportName = folderToExport.get(track);

    // Try prefix-fallback for tracks whose arrays are commented out (e.g. DONINGTON_PARK with no active files).
    // exportHint is passed by fetch-setups and is authoritative for disconnected folder/export names.
    let resolvedExport = exportName;
    let resolvedTrack = track; // folder name used in file paths (may differ from track if renamed)
    if (!resolvedExport) {
        const prefixMatch = findExportByFolderPrefix(track, allExports, sharedExports);
        if (prefixMatch) {
            console.log(
                `\nℹ  Matched "${track}" → ${prefixMatch} (no active file entries found, matched by name)`,
            );
            const expOverride = await prompt(
                `  Export name (press enter to accept "${prefixMatch}"): `,
            );
            resolvedExport = expOverride.trim()
                ? expOverride
                      .trim()
                      .toUpperCase()
                      .replace(/[^A-Z0-9]+/g, '_')
                      .replace(/^_+|_+$/g, '')
                : prefixMatch;
            const folderOverride = await prompt(`  Folder name (press enter to use "${track}"): `);
            if (folderOverride.trim() && folderOverride.trim() !== track) {
                resolvedTrack = folderOverride.trim().toLowerCase();
                for (const c of CARS) {
                    const oldDir = path.join(PROJECT_ROOT, 'public/setups', c, track);
                    const newDir = path.join(PROJECT_ROOT, 'public/setups', c, resolvedTrack);
                    try {
                        renameSync(oldDir, newDir);
                        console.log(`  → Renamed ${c}/${track} → ${resolvedTrack}`);
                    } catch {
                        /* dir may not exist for this car */
                    }
                }
            }
        } else {
            resolvedExport = exportHint ?? null;
        }
    }

    if (!resolvedExport) {
        const pairs = pairSetups(rawSetups);
        currentContent = await handleNewTrack(car, track, pairs, currentContent);
        anyChanges = true;
        continue;
    }

    if (sharedExports.has(resolvedExport)) {
        console.log(
            `\n⚠  ${resolvedExport} shares setups with another track — skipping ${car}/${resolvedTrack}. Add manually.`,
        );
        continue;
    }

    const existing = trackData[resolvedExport]?.setups?.[car] ?? [];

    const existingFilenames = new Set(existing.map((e) => filenameFromPath(e.file)));
    const setups = rawSetups.filter((s) => !existingFilenames.has(s.filename));

    if (setups.length === 0) {
        console.log(`\n${car} / ${resolvedTrack} — all files already registered, skipping.`);
        continue;
    }

    // Enrich each setup with authorId from its sidecar if available
    const setupsWithMeta = setups.map((s) => {
        const meta = readMeta(
            path.join(PROJECT_ROOT, 'public/setups', car, resolvedTrack, s.filename),
        );
        return meta ? { ...s, authorId: meta.authorId, timestamp: meta.timestamp } : s;
    });

    const allPairs = pairSetups(setupsWithMeta);

    const existingRace = existing.filter((e) => !isQual(e));

    // Reject orphaned qualifying setups — a qual with no race sibling is not useful.
    // A qual is only truly orphaned if no matching race exists in existing entries either.
    const orphanedQuals = allPairs.filter((p) => {
        if (!p.qual || p.race) return false;
        const qualStem = getStem(p.qual);
        const qualLooseKey = looseKey(p.qual);
        return !existingRace.some((e) => {
            const f = filenameFromPath(e.file);
            return getStem(f) === qualStem || (qualLooseKey && looseKey(f) === qualLooseKey);
        });
    });
    for (const p of orphanedQuals) {
        console.log(
            `\n  ⚠  Skipping orphaned qualifying setup (no matching race found): ${p.qual}`,
        );
    }
    const orphanedQualFiles = new Set(orphanedQuals.map((p) => p.qual));
    const pairs = allPairs.filter((p) => p.race || (p.qual && !orphanedQualFiles.has(p.qual)));

    if (pairs.length === 0 && orphanedQuals.length > 0) {
        console.log(`  No race setups to add.`);
        continue;
    }

    // Budget counts race setups only; qualifying setups are free.
    // Existing and newly-downloaded race setups are ranked together by
    // recency (season embedded in the filename, falling back to the real
    // Discord upload date) — this is what keeps the tool from ever
    // preferring a demonstrably-older "new" file just because it's new, or
    // pruning an "existing" one just because it's existing (confirmed live
    // 2026-09-30: naive "always keep new, prune oldest-existing" discarded
    // a last-season Summit Point setup to make room for one from 2021).
    const existingRaceCandidates = existingRace.map((e) => {
        const filename = filenameFromPath(e.file);
        const meta = readMeta(
            path.join(PROJECT_ROOT, 'public/setups', car, resolvedTrack, filename),
        );
        return { key: `existing:${filename}`, filename, timestamp: meta?.timestamp ?? null };
    });
    const newRaceCandidates = pairs
        .filter((p) => p.race)
        .map((p) => {
            const meta = readMeta(
                path.join(PROJECT_ROOT, 'public/setups', car, resolvedTrack, p.race),
            );
            return { key: `new:${p.race}`, filename: p.race, timestamp: meta?.timestamp ?? null };
        });

    const { dropKeys } = selectKeepers(
        [...existingRaceCandidates, ...newRaceCandidates],
        MAX_SETUPS,
    );
    const flaggedExisting = new Set(
        existingRaceCandidates.filter((c) => dropKeys.has(c.key)).map((c) => c.filename),
    );
    const flaggedNewRaces = new Set(
        newRaceCandidates.filter((c) => dropKeys.has(c.key)).map((c) => c.filename),
    );

    printPreview(car, resolvedTrack, pairs, existing, flaggedExisting, flaggedNewRaces);

    const decision = await getPruningDecision({
        existing: [...flaggedExisting],
        newRaces: [...flaggedNewRaces],
    });
    const droppedNewRaces = new Set(decision.newRaces);

    const confirm = (await prompt('\n  Apply changes? [y/n/i] ')).toLowerCase();
    if (confirm !== 'y' && confirm !== 'i') {
        console.log('  Skipped.');
        continue;
    }

    // A pruned-away race's qual (if any) is on the same pair object, so
    // filtering by race drops both halves in one step.
    let approvedPairs = pairs.filter((p) => !(p.race && droppedNewRaces.has(p.race)));

    if (confirm === 'i') {
        const interactivelyApproved = [];
        for (const pair of approvedPairs) {
            const label = [
                pair.qual && `${pair.qual}${pair.ambiguous ? ' [AMBIGUOUS]' : ' [QUAL]'}`,
                pair.race && `${pair.race}${pair.ambiguous ? ' [AMBIGUOUS]' : ''}`,
            ]
                .filter(Boolean)
                .join(' + ');
            const answer = (await prompt(`    Add ${label}? [y/n] `)).toLowerCase();
            if (answer === 'y') interactivelyApproved.push(pair);
        }
        approvedPairs = interactivelyApproved;
    }

    if (approvedPairs.length === 0 && decision.existing.length === 0) {
        console.log('  Nothing to apply, skipping.');
        continue;
    }

    // Setup files (.sto) queued for deletion — their .meta.json sidecar
    // (if any) is deleted alongside, unless another export still lists it.
    const filesToDelete = []; // paths relative to public/setups/<car>
    const scope = { exportName: resolvedExport, car };

    const incomingHasQual = approvedPairs.some((p) => p.qual);
    for (const filename of decision.existing) {
        const filePath = existing.find((e) => e.file.endsWith('/' + filename))?.file;
        if (filePath) {
            currentContent = removeEntry(currentContent, filePath, scope);
            filesToDelete.push(filePath);
        }
        if (!incomingHasQual) continue;
        const raceStem = getStem(filename);
        const raceLooseKey = looseKey(filename);
        const pairedQual = existing.find((e) => {
            const f = filenameFromPath(e.file);
            if (detectType(f).type !== 'qual') return false;
            return getStem(f) === raceStem || (raceLooseKey && looseKey(f) === raceLooseKey);
        });
        if (pairedQual) {
            currentContent = removeEntry(currentContent, pairedQual.file, scope);
            filesToDelete.push(pairedQual.file);
        }
    }

    for (const pair of pairs) {
        if (!pair.race || !droppedNewRaces.has(pair.race)) continue;
        filesToDelete.push(`${resolvedTrack}/${pair.race}`);
        if (pair.qual) {
            filesToDelete.push(`${resolvedTrack}/${pair.qual}`);
        }
    }

    for (const relPath of filesToDelete) {
        // Another export (ROAD_AMERICA_500 shares road-america/) may still
        // list the file: drop the entry here, but keep the file.
        if (isReferenced(currentContent, car, relPath)) {
            console.log(`  ↪  Kept ${relPath} on disk: another track still uses it`);
            continue;
        }
        const filePath = path.join(PROJECT_ROOT, 'public/setups', car, relPath);
        try {
            unlinkSync(filePath);
            console.log(`  🗑  Deleted ${path.relative(PROJECT_ROOT, filePath)}`);
        } catch {
            /* already gone */
        }
        try {
            unlinkSync(filePath + '.meta.json');
        } catch {
            /* no sidecar */
        }
    }

    const entries = [];
    for (const pair of approvedPairs) {
        if (pair.qual) entries.push(formatEntry(resolvedTrack, pair.qual, true));
        if (pair.race) entries.push(formatEntry(resolvedTrack, pair.race, false));
    }
    try {
        currentContent = insertEntries(currentContent, resolvedExport, car, entries);
        anyChanges = true;
    } catch {
        if (!hasSetupsBlock(currentContent, resolvedExport)) {
            // Export exists but has no setups key — add one (e.g. COTA stub entries)
            const entriesMap = Object.fromEntries(CARS.map((c) => [c, []]));
            for (const pair of approvedPairs) {
                if (pair.qual) entriesMap[car].push({ filename: pair.qual, isQual: true });
                if (pair.race) entriesMap[car].push({ filename: pair.race, isQual: false });
            }
            currentContent = addSetupsToExport(
                currentContent,
                resolvedExport,
                resolvedTrack,
                entriesMap,
            );
            anyChanges = true;
        } else {
            console.log(
                `  ⚠  Could not insert into "${car}" array in ${resolvedExport} — arrays may be commented out. Add manually.`,
            );
        }
    }
}

if (anyChanges) {
    writeFileSync(TRACK_DATA_PATH, currentContent, 'utf8');
    console.log('\n✓ src/data/track-data.js updated.');
    console.log('  Review: git diff src/data/track-data.js');
} else {
    console.log('\nNo changes written.');
}
