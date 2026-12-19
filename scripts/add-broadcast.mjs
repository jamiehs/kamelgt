import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { fileURLToPath } from 'url';
import path from 'path';

import {
    parseSeasonBlocks,
    pickCurrentBlock,
    pickBlockById,
    findUnfilledEntry,
    titleMatchesRound,
    buildSearchQuery,
    averageRecentOffset,
    insertUrl,
    insertThumb,
} from './lib/broadcast-data.mjs';
import {
    checkFfmpegAvailable,
    checkBroadcastThumbnail,
    passMessage,
    ARCHIVE_DIR,
    shortError,
} from './lib/thumbnail.mjs';
import { loadCarDetectorShowing } from './lib/car-detector.mjs';
import { createSceneScorerShowing } from './lib/scene-score.mjs';
import { createProgress, cleanUpOnCancel } from './lib/progress.mjs';
import { interactiveChooser, autoChooser } from './lib/frame-picker.mjs';
import { grabFromVideo } from './lib/pace-lap.mjs';
import { checkYtDlpAvailable, searchYouTube, hasAired } from './lib/yt-search.mjs';
import { prompt } from './lib/prompt.mjs';
import { exitWithHelpIfAsked } from './lib/help.mjs';

exitWithHelpIfAsked({
    command: 'npm run add-broadcast --',
    args: '[options]',
    summary:
        "Finds the current season's next round without a video in src/data/broadcasts.ts, searches\n" +
        "YouTube for GSRC's broadcast of it and writes the URL (with a ?t= start time). A stream that\n" +
        "hasn't aired yet is skipped. Then checks the thumbnail like fix-thumbnails (a scenic shot is\n" +
        'kept). Downloads the race at 720p to working-data/videos/ (kept for re-runs) and archives\n' +
        'up to 20 frames in thumbnail-archive/: 4 from the pace lap, then 4 bursts from the race.\n' +
        'If the download fails, it streams 12 frames instead. Needs yt-dlp and ffmpeg.',
    options: [
        {
            flag: '--season <id>',
            text: 'Fill a round of this season instead of the current one.',
            example: '--season 26S4',
        },
        { flag: 'help, --help, -h', text: 'Show this help.' },
    ],
    examples: ['npm run add-broadcast', 'npm run add-broadcast -- --season 26S4'],
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');
const BROADCASTS_PATH = path.join(PROJECT_ROOT, 'src/data/broadcasts.ts');
const PUBLIC_DIR = path.join(PROJECT_ROOT, 'public');

const CHANNEL_HANDLE = '@GSRCBroadcasting';
const SEARCH_RESULT_COUNT = 20;
const OFFSET_WINDOW = 10;

function formatDuration(seconds) {
    if (!Number.isFinite(seconds)) return 'unknown length';
    const m = Math.floor(seconds / 60);
    const s = Math.round(seconds % 60);
    return `${m}m${String(s).padStart(2, '0')}s`;
}

// If YouTube's thumbnail for the new broadcast is a title card (or, with the
// optional detector, shows no cars), offers frames from the race on a contact
// sheet and adds `thumb:` for the one picked. Never fails the run: the URL is
// already written.
async function fixThumbnail(content, block, roundNumber, url) {
    if (!checkFfmpegAvailable()) {
        console.warn(
            'ffmpeg not found, so the thumbnail was not checked. Install it with: brew install ffmpeg',
        );
        return content;
    }
    const entry = parseSeasonBlocks(content).find((b) => b.id === block.id).entries[
        roundNumber - 1
    ];
    const tempDir = mkdtempSync(path.join(tmpdir(), 'kamelgt-thumbs-'));
    const controller = new AbortController();
    const removeCancel = cleanUpOnCancel({ tempDir, controller });
    const progress = createProgress();
    try {
        console.log('Checking the YouTube thumbnail...');
        const detector = await loadCarDetectorShowing(progress);
        const sceneScorer = detector ? createSceneScorerShowing(progress) : null;
        const result = await checkBroadcastThumbnail(url, {
            seasonId: block.id,
            roundNumber,
            trackKey: entry.trackKey,
            publicDir: PUBLIC_DIR,
            tempDir,
            detector,
            sceneScorer,
            carLine: 'empty',
            archiveRoot: ARCHIVE_DIR,
            archiveAlways: true,
            grab: grabFromVideo,
            choose: process.stdin.isTTY ? interactiveChooser() : autoChooser,
            progress,
            signal: controller.signal,
            log: progress.log,
        });
        if (result.status === 'ok') {
            const message = passMessage(result);
            if (message) console.log(message);
            return content;
        }
        if (result.status === 'unfixed') {
            console.warn("  No racing frame found; keeping YouTube's.");
            return content;
        }
        if (result.status === 'kept') {
            console.log(
                "  Keeping YouTube's, as asked (noted in scripts/data/thumbnail-keep.json).",
            );
            return content;
        }
        if (result.status === 'skipped') {
            console.log('  Skipped. Run npm run fix-thumbnails -- --pick to choose later.');
            return content;
        }
        const updated = insertThumb(content, entry, result.thumb);
        writeFileSync(BROADCASTS_PATH, updated, 'utf8');
        console.log(`  ✓ Saved public${result.thumb}`);
        return updated;
    } catch (err) {
        console.warn(`  Thumbnail check failed: ${shortError(err)}`);
        return content;
    } finally {
        removeCancel();
        rmSync(tempDir, { recursive: true, force: true });
    }
}

async function main() {
    if (!checkYtDlpAvailable()) {
        console.error('yt-dlp not found on PATH.');
        console.error('Install it with: brew install yt-dlp');
        process.exit(1);
        return;
    }

    const content = readFileSync(BROADCASTS_PATH, 'utf8');
    const blocks = parseSeasonBlocks(content);
    // --season 26S4 fills an earlier season instead of the current one.
    const seasonFlag = process.argv.indexOf('--season');
    const seasonId = seasonFlag === -1 ? null : process.argv[seasonFlag + 1];
    if (seasonFlag !== -1 && !seasonId) {
        console.error('Usage: npm run add-broadcast -- --season <id>   (e.g. 26S4)');
        process.exit(1);
        return;
    }
    if (seasonId && !pickBlockById(blocks, seasonId)) {
        console.error(`No season with id ${seasonId} in broadcasts.ts.`);
        process.exit(1);
        return;
    }
    const today = new Date().toISOString().slice(0, 10);
    const block = seasonId ? pickBlockById(blocks, seasonId) : pickCurrentBlock(blocks, today);
    if (!block) {
        console.error('No season blocks found in broadcasts.ts.');
        process.exit(1);
        return;
    }

    const found = findUnfilledEntry(block);
    if (!found) {
        console.log(`All broadcasts for ${block.label} already have URLs.`);
        return;
    }
    const { entry, roundNumber } = found;

    const query = buildSearchQuery(block.id);
    let results;
    try {
        results = searchYouTube(query, SEARCH_RESULT_COUNT);
    } catch (err) {
        console.error(`yt-dlp search failed: ${err.stderr ?? err.message}`);
        process.exit(1);
        return;
    }
    const channelResults = results.filter((r) => r.uploaderId === CHANNEL_HANDLE);
    const totalRounds = block.entries.length;
    const roundResults = channelResults.filter((r) =>
        titleMatchesRound(r.title, roundNumber, totalRounds),
    );
    // A scheduled stream only has YouTube's grey placeholder, and the site
    // already shows a dated placeholder for it: wait until it has aired.
    const matches = roundResults.filter(hasAired);
    if (matches.length === 0 && roundResults.length > 0) {
        const status = roundResults.some((r) => r.liveStatus === 'is_live')
            ? 'is live now'
            : 'is scheduled but has not aired yet';
        console.log(
            `Round ${roundNumber} (${entry.trackKey}) ${status}. Run this again after the race.`,
        );
        return;
    }

    let chosen;
    if (matches.length === 1) {
        chosen = matches[0];
    } else if (matches.length === 0) {
        console.log(
            `No broadcast found yet for Round ${roundNumber} (${entry.trackKey}) from ${CHANNEL_HANDLE} — try again later.`,
        );
        return;
    } else {
        console.log(`Multiple candidates found for Round ${roundNumber}:`);
        matches.forEach((r, i) => {
            console.log(`  [${i + 1}] ${r.title} (${formatDuration(r.duration)})`);
        });
        const choice = await prompt('  Pick one (number): ');
        const idx = parseInt(choice, 10) - 1;
        if (!(idx >= 0 && idx < matches.length)) {
            console.log('  Invalid choice, aborting.');
            process.exit(1);
            return;
        }
        chosen = matches[idx];
    }

    const offset = averageRecentOffset(content, OFFSET_WINDOW);
    const url = `https://youtu.be/${chosen.id}?t=${offset}`;

    console.log(
        `Found: ${chosen.title} (${formatDuration(chosen.duration)}) — writing t=${offset}`,
    );

    let updated = insertUrl(content, entry, url);
    writeFileSync(BROADCASTS_PATH, updated, 'utf8');
    updated = await fixThumbnail(updated, block, roundNumber, url);
    console.log('\n✓ src/data/broadcasts.ts updated.');
    console.log('  Review: git diff src/data/broadcasts.ts public/custom-thumbs');
}

main().catch((err) => {
    console.error(err.message);
    process.exit(1);
});
