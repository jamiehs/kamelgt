// Replaces broadcast thumbnails that won't do: a GSRC title card, or, with
// the optional car detector (npm run setup-vision), a frame with no cars.
// Thumbnails that pass keep YouTube's; so do those listed in
// scripts/data/thumbnail-keep.json.
//
//   npm run fix-thumbnails                    every season, automatic picks
//   npm run fix-thumbnails -- --season 26S4   one season
//   npm run fix-thumbnails -- --pick          choose each from a contact sheet
//   npm run fix-thumbnails -- --dry-run       list them, change nothing
//   npm run fix-thumbnails -- --cars lonely   also fail one-car frames
//                                             (off | empty (default) | lonely)
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { fileURLToPath } from 'url';
import path from 'path';

import { parseSeasonBlocks, insertThumb } from './lib/broadcast-data.mjs';
import { checkYtDlpAvailable } from './lib/yt-search.mjs';
import {
    checkFfmpegAvailable,
    cropLetterbox,
    downloadYouTubeThumb,
    readSample,
    scoreFrame,
    describeScore,
    isTitleCard,
    thumbnailFailure,
    youTubeId,
    checkBroadcastThumbnail,
    ARCHIVE_DIR,
    shortError,
    safeCarStats,
} from './lib/thumbnail.mjs';
import { loadCarDetector, VISION_HINT } from './lib/car-detector.mjs';
import { interactiveChooser, autoChooser } from './lib/frame-picker.mjs';
import { readKeepList } from './lib/thumbnail-keep.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');
const BROADCASTS_PATH = path.join(PROJECT_ROOT, 'src/data/broadcasts.ts');
const PUBLIC_DIR = path.join(PROJECT_ROOT, 'public');
const CAR_LINES = ['off', 'empty', 'lonely'];

function flagValue(name) {
    const i = process.argv.indexOf(name);
    return i === -1 ? null : process.argv[i + 1];
}

async function main() {
    const dryRun = process.argv.includes('--dry-run');
    const pick = process.argv.includes('--pick');
    const seasonId = flagValue('--season')?.toUpperCase() ?? null;
    const carLine = flagValue('--cars') ?? 'empty';
    if (!CAR_LINES.includes(carLine)) {
        console.error(`--cars must be one of: ${CAR_LINES.join(', ')}`);
        process.exit(1);
    }

    if (!checkFfmpegAvailable()) {
        console.error('ffmpeg not found on PATH. Install it with: brew install ffmpeg');
        process.exit(1);
    }
    if (!dryRun && !checkYtDlpAvailable()) {
        console.error('yt-dlp not found on PATH. Install it with: brew install yt-dlp');
        process.exit(1);
    }
    const detector = carLine === 'off' ? null : await loadCarDetector();
    if (carLine !== 'off' && !detector) console.log(VISION_HINT);

    // Every broadcast with a video, no thumbnail of its own, and not kept.
    const keep = readKeepList();
    const targets = [];
    for (const block of parseSeasonBlocks(readFileSync(BROADCASTS_PATH, 'utf8'))) {
        if (seasonId && block.id.toUpperCase() !== seasonId) continue;
        block.entries.forEach((entry, i) => {
            const id = entry.url && youTubeId(entry.url);
            if (id && !entry.thumb && !keep.has(id)) {
                targets.push({
                    seasonId: block.id,
                    index: i,
                    trackKey: entry.trackKey,
                    url: entry.url,
                });
            }
        });
    }
    if (seasonId && targets.length === 0) {
        console.log(`No broadcasts to check in ${seasonId}.`);
        return;
    }
    console.log(`Checking ${targets.length} YouTube thumbnails...`);

    const tempDir = mkdtempSync(path.join(tmpdir(), 'kamelgt-thumbs-'));
    try {
        // First pass: judge YouTube's thumbnails. Cheap, so do them all.
        const bad = [];
        for (const t of targets) {
            const id = youTubeId(t.url);
            const file = path.join(tempDir, `${id}.jpg`);
            try {
                await downloadYouTubeThumb(id, file);
            } catch (err) {
                console.warn(`  ${t.seasonId} R${t.index + 1} ${t.trackKey}: ${err.message}`);
                continue;
            }
            const score = scoreFrame(readSample(file, true));
            let cars = null;
            if (detector && !isTitleCard(score)) {
                const cropped = path.join(tempDir, `${id}-16x9.jpg`);
                try {
                    cropLetterbox(file, cropped);
                    cars = await safeCarStats(detector, cropped, console.warn);
                } catch (err) {
                    console.warn(`  Car check failed: ${err.message}`);
                }
            }
            const reason = thumbnailFailure(score, cars, carLine);
            if (reason) bad.push({ ...t, score, cars, reason });
        }
        console.log(`${bad.length} fail:`);
        for (const b of bad) {
            const detail =
                b.reason === 'title-card' ? describeScore(b.score) : `${b.cars.count} cars`;
            console.log(`  ${b.seasonId} R${b.index + 1} ${b.trackKey}  ${b.reason} (${detail})`);
        }
        if (dryRun || bad.length === 0) return;

        // Second pass: grab frames for each one and pick, writing as we go.
        const choose = pick && process.stdin.isTTY ? interactiveChooser() : autoChooser;
        const counts = { fixed: 0, kept: 0, skipped: 0, unfixed: 0 };
        for (const b of bad) {
            console.log(`\n${b.seasonId} R${b.index + 1} ${b.trackKey}`);
            const broadcastDir = path.join(tempDir, `${b.seasonId}-${b.index + 1}`);
            mkdirSync(broadcastDir);
            let result;
            try {
                result = await checkBroadcastThumbnail(b.url, {
                    seasonId: b.seasonId,
                    roundNumber: b.index + 1,
                    trackKey: b.trackKey,
                    publicDir: PUBLIC_DIR,
                    tempDir: broadcastDir,
                    detector,
                    carLine,
                    archiveRoot: ARCHIVE_DIR,
                    choose,
                    log: console.log,
                });
            } catch (err) {
                console.warn(`  Failed: ${shortError(err)}`);
                counts.unfixed++;
                continue;
            }
            if (result.status === 'ok') continue;
            counts[result.status]++;
            if (result.status === 'unfixed')
                console.warn('  No racing frame found; left as it is.');
            if (result.status === 'kept') console.log("  Keeping YouTube's.");
            if (result.status === 'skipped') console.log('  Skipped.');
            if (result.status !== 'fixed') continue;
            // Re-read each time: every insert moves the offsets after it.
            const content = readFileSync(BROADCASTS_PATH, 'utf8');
            const block = parseSeasonBlocks(content).find((x) => x.id === b.seasonId);
            writeFileSync(
                BROADCASTS_PATH,
                insertThumb(content, block.entries[b.index], result.thumb),
                'utf8',
            );
            console.log(`  ✓ ${result.thumb}`);
        }
        console.log(
            `\nOf ${bad.length}: ${counts.fixed} fixed, ${counts.kept} kept, ` +
                `${counts.skipped} skipped, ${counts.unfixed} unfixed.`,
        );
        console.log('Review: git diff src/data/broadcasts.ts scripts/data/thumbnail-keep.json');
    } finally {
        rmSync(tempDir, { recursive: true, force: true });
    }
}

main().catch((err) => {
    console.error(err.message);
    process.exit(1);
});
