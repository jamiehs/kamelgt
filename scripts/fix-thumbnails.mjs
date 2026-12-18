// Replaces broadcast thumbnails that show GSRC's title card with a frame
// from the race. Only broadcasts whose YouTube thumbnail is a title card are
// touched; the rest keep YouTube's.
//
//   npm run fix-thumbnails                  every season
//   npm run fix-thumbnails -- --season 26S4 one season
//   npm run fix-thumbnails -- --dry-run     list them, change nothing
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { fileURLToPath } from 'url';
import path from 'path';

import { parseSeasonBlocks, insertThumb } from './lib/broadcast-data.mjs';
import { checkYtDlpAvailable } from './lib/yt-search.mjs';
import {
    checkFfmpegAvailable,
    downloadYouTubeThumb,
    readSample,
    scoreFrame,
    describeScore,
    isTitleCard,
    youTubeId,
    checkBroadcastThumbnail,
} from './lib/thumbnail.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');
const BROADCASTS_PATH = path.join(PROJECT_ROOT, 'src/data/broadcasts.ts');
const PUBLIC_DIR = path.join(PROJECT_ROOT, 'public');

async function main() {
    const dryRun = process.argv.includes('--dry-run');
    const seasonFlag = process.argv.indexOf('--season');
    const seasonId = seasonFlag === -1 ? null : process.argv[seasonFlag + 1]?.toUpperCase();

    if (!checkFfmpegAvailable()) {
        console.error('ffmpeg not found on PATH. Install it with: brew install ffmpeg');
        process.exit(1);
    }
    if (!dryRun && !checkYtDlpAvailable()) {
        console.error('yt-dlp not found on PATH. Install it with: brew install yt-dlp');
        process.exit(1);
    }

    // Every broadcast with a video and no thumbnail of its own.
    const targets = [];
    for (const block of parseSeasonBlocks(readFileSync(BROADCASTS_PATH, 'utf8'))) {
        if (seasonId && block.id.toUpperCase() !== seasonId) continue;
        block.entries.forEach((entry, i) => {
            if (entry.url && !entry.thumb && youTubeId(entry.url)) {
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
        // First pass: score YouTube's thumbnails. Cheap, so do them all.
        const bad = [];
        for (const t of targets) {
            const file = path.join(tempDir, `${youTubeId(t.url)}.jpg`);
            try {
                await downloadYouTubeThumb(youTubeId(t.url), file);
            } catch (err) {
                console.warn(`  ${t.seasonId} R${t.index + 1} ${t.trackKey}: ${err.message}`);
                continue;
            }
            const score = scoreFrame(readSample(file, true));
            if (isTitleCard(score)) bad.push({ ...t, score });
        }
        console.log(`${bad.length} show a title card:`);
        for (const b of bad) {
            console.log(
                `  ${b.seasonId} R${b.index + 1} ${b.trackKey}  (${describeScore(b.score)})`,
            );
        }
        if (dryRun || bad.length === 0) return;

        // Second pass: grab a racing frame for each one, writing as we go.
        let fixed = 0;
        for (const b of bad) {
            console.log(`\n${b.seasonId} R${b.index + 1} ${b.trackKey}`);
            let result;
            try {
                result = await checkBroadcastThumbnail(b.url, {
                    seasonId: b.seasonId,
                    roundNumber: b.index + 1,
                    trackKey: b.trackKey,
                    publicDir: PUBLIC_DIR,
                    tempDir,
                    log: console.log,
                });
            } catch (err) {
                console.warn(`  Failed: ${err.stderr?.toString() || err.message}`);
                continue;
            }
            if (result.status !== 'fixed') {
                console.warn('  No racing frame found; left as it is.');
                continue;
            }
            // Re-read each time: every insert moves the offsets after it.
            const content = readFileSync(BROADCASTS_PATH, 'utf8');
            const block = parseSeasonBlocks(content).find((x) => x.id === b.seasonId);
            writeFileSync(
                BROADCASTS_PATH,
                insertThumb(content, block.entries[b.index], result.thumb),
                'utf8',
            );
            console.log(`  ✓ ${result.thumb}`);
            fixed++;
        }
        console.log(`\nFixed ${fixed} of ${bad.length}. Review: git diff src/data/broadcasts.ts`);
    } finally {
        rmSync(tempDir, { recursive: true, force: true });
    }
}

main().catch((err) => {
    console.error(err.message);
    process.exit(1);
});
