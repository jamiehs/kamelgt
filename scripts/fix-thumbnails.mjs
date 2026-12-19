// Replaces broadcast thumbnails that won't do: a GSRC title card, or, with
// the optional car detector (npm run setup-vision), a frame with no cars.
// Thumbnails that pass keep YouTube's; so do those listed in
// scripts/data/thumbnail-keep.json.
//
//   npm run fix-thumbnails                    every season, automatic picks
//   npm run fix-thumbnails -- --season 26S4   one season
//   npm run fix-thumbnails -- --season 26S4 --round 6   one broadcast
//   npm run fix-thumbnails -- --season 26S4 --round 6 --pick --force
//                                             pick even though the check passes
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
    downloadYouTubeThumb,
    describeScore,
    youTubeId,
    checkBroadcastThumbnail,
    thumbnailTargets,
    ARCHIVE_DIR,
    shortError,
    judgeThumbnail,
} from './lib/thumbnail.mjs';
import { createSceneScorerShowing } from './lib/scene-score.mjs';
import { loadCarDetectorShowing } from './lib/car-detector.mjs';
import { createProgress, cleanUpOnCancel } from './lib/progress.mjs';
import { interactiveChooser, autoChooser } from './lib/frame-picker.mjs';
import { readKeepList } from './lib/thumbnail-keep.mjs';
import { exitWithHelpIfAsked } from './lib/help.mjs';

exitWithHelpIfAsked({
    command: 'npm run fix-thumbnails --',
    args: '[options]',
    summary:
        "Replaces YouTube thumbnails that won't do: GSRC title cards, and (with npm run setup-vision)\n" +
        'frames with no cars, unless CLIP rates them a scenic view of the track. Each failure gets 12\n' +
        'frames from the middle of the race, saved full-size in thumbnail-archive/, and a replacement\n' +
        'picked from them. Needs yt-dlp and ffmpeg.',
    options: [
        { flag: '--season <id>', text: 'Check one season only.', example: '--season 25S4' },
        {
            flag: '--round <n>',
            text: 'With --season: check one broadcast only.',
            example: '--round 6',
        },
        {
            flag: '--pick',
            text: 'Choose each replacement from a numbered contact sheet (else automatic).',
        },
        {
            flag: '--force',
            text: 'With --season: offer frames even when the check passes.',
        },
        {
            flag: '--cars <line>',
            text: 'off = title cards only, empty = no cars (default), lonely = one car or none.',
            example: '--cars lonely',
        },
        { flag: '--dry-run', text: 'List the failures, change nothing.' },
        { flag: 'help, --help, -h', text: 'Show this help.' },
    ],
    examples: [
        'npm run fix-thumbnails -- --dry-run',
        'npm run fix-thumbnails -- --pick --season 25S4',
        'npm run fix-thumbnails -- --pick --season 25S4 --round 4 --force',
    ],
});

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
    const force = process.argv.includes('--force');
    const seasonId = flagValue('--season')?.toUpperCase() ?? null;
    const roundFlag = flagValue('--round');
    const round = roundFlag === null ? null : Number(roundFlag);
    if (round !== null && (!seasonId || !Number.isInteger(round) || round < 1)) {
        console.error('--round needs a round number and a --season, e.g. --season 25S4 --round 6');
        process.exit(1);
    }
    if (force && !seasonId) {
        console.error(
            '--force needs a --season (and usually a --round), e.g. --season 25S4 --round 4',
        );
        process.exit(1);
    }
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
    const progress = createProgress();
    const detector = carLine === 'off' ? null : await loadCarDetectorShowing(progress);
    // Loads CLIP only if a thumbnail fails for want of cars.
    const sceneScorer = detector ? createSceneScorerShowing(progress) : null;

    // Every broadcast with a video, no thumbnail of its own, and not kept.
    const targets = thumbnailTargets(parseSeasonBlocks(readFileSync(BROADCASTS_PATH, 'utf8')), {
        seasonId,
        round,
        keep: readKeepList(),
    });
    if (seasonId && targets.length === 0) {
        const where = round ? `${seasonId} R${round}` : seasonId;
        console.log(
            `No broadcasts to check in ${where} (no video yet, a custom thumbnail already, or kept).`,
        );
        return;
    }

    const tempDir = mkdtempSync(path.join(tmpdir(), 'kamelgt-thumbs-'));
    const controller = new AbortController();
    cleanUpOnCancel({ tempDir, controller });
    try {
        // First pass: judge YouTube's thumbnails, all of them.
        const bad = [];
        const scenicShots = [];
        const checking = progress.bar(
            `Checking ${targets.length} YouTube thumbnails`,
            targets.length,
        );
        for (const t of targets) {
            const name = `${t.seasonId} R${t.index + 1} ${t.trackKey}`;
            checking.show(name);
            const id = youTubeId(t.url);
            const file = path.join(tempDir, `${id}.jpg`);
            try {
                await downloadYouTubeThumb(id, file);
            } catch (err) {
                progress.log(`  ${name}: ${err.message}`);
                checking.tick();
                continue;
            }
            const { score, cars, scenic, reason } = await judgeThumbnail(file, {
                trackKey: t.trackKey,
                detector,
                sceneScorer,
                carLine,
                force,
                log: (message) => progress.log(`  ${name}: ${message.trim()}`),
            });
            if (!reason && scenic !== null) scenicShots.push({ ...t, cars, scenic });
            if (reason) bad.push({ ...t, score, cars, reason });
            checking.tick();
        }
        checking.done();
        console.log(`${bad.length} fail:`);
        for (const b of bad) {
            const detail =
                b.reason === 'title-card'
                    ? describeScore(b.score)
                    : b.cars
                      ? `${b.cars.count} ${b.cars.count === 1 ? 'car' : 'cars'}`
                      : 'no car check';
            console.log(`  ${b.seasonId} R${b.index + 1} ${b.trackKey}  ${b.reason} (${detail})`);
        }
        if (scenicShots.length > 0) {
            console.log(`Kept as scenic shots: ${scenicShots.length}`);
            for (const s of scenicShots) {
                const cars = `${s.cars.count} ${s.cars.count === 1 ? 'car' : 'cars'}`;
                console.log(
                    `  ${s.seasonId} R${s.index + 1} ${s.trackKey}  ${cars}, scenic ${s.scenic.toFixed(2)}`,
                );
            }
        }
        if (dryRun || bad.length === 0) return;

        // Second pass: grab frames for each one and pick, writing as we go.
        const choose = pick && process.stdin.isTTY ? interactiveChooser() : autoChooser;
        const counts = { fixed: 0, kept: 0, skipped: 0, unfixed: 0 };
        for (const [i, b] of bad.entries()) {
            console.log(
                `\n[${i + 1}/${bad.length}] ${b.seasonId} R${b.index + 1} ${b.trackKey}: ${b.reason}`,
            );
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
                    sceneScorer,
                    carLine,
                    archiveRoot: ARCHIVE_DIR,
                    choose,
                    force,
                    progress,
                    signal: controller.signal,
                    log: progress.log,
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
