// Detects YouTube thumbnails that show a broadcast's title card instead of
// racing, and replaces them with a frame grabbed from the race itself.
//
// YouTube picks a broadcast's hq1-hq3 frames itself, and for a livestream it
// seems to take them early: GSRC's 26S4 thumbnails show the red "starting
// grid" card. A title card is easy to tell apart by colour alone, whatever
// its colour: shrunk to a few hundred pixels, it is one vivid hue from edge
// to edge, while a racing scene is a mix of grey track, green grass, sky and
// cars. A black screen is caught by its brightness. That needs ffmpeg and
// some arithmetic, not a computer-vision library.

import { execFile, execFileSync, spawnSync } from 'child_process';
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import { promisify } from 'util';

import { carFailure, carStats } from './car-count.mjs';
import {
    autoChooser,
    autoPick,
    makeContactSheet,
    middleOutTimes,
    sheetTiles,
} from './frame-picker.mjs';
import { addToKeepList, KEEP_PATH } from './thumbnail-keep.mjs';
import { quietProgress } from './progress.mjs';
import { SCENIC_LINE } from './scene-score.mjs';

const execFileAsync = promisify(execFile);

// Frames are scored at this size: enough to judge colour, small enough that
// text, grain and the glitch overlay average away.
export const SAMPLE_WIDTH = 32;
export const SAMPLE_HEIGHT = 18;
// How many pixels deep the border ring is, at the sample size.
const BORDER = 2;

// A frame is a title card when one hue, at least this vivid, covers at least
// TITLE_CARD_SHARE of the frame and of its border, or when it is nearly
// black. Measured over all 466 hq3s on 2026-12-18:
// - the three red grid cards scored 0.51-0.74 (the lower of frame/border);
//   the best real racing frame 0.29 (yellow), so 0.4 sits between them;
// - at saturation 0.45 instead of 0.6, sunlit orange tarmac scored 0.47:
//   painted graphics are more vivid than anything on track;
// - the darkest real frames are 0.16 (an intro) and 0.21 (night racing).
const VIVID_SATURATION = 0.6;
const VIVID_BRIGHTNESS = 0.25;
const TITLE_CARD_SHARE = 0.4;
const BLACK_SCREEN = 0.1;
// Hue is binned in 30-degree slices, centred on red, orange, yellow, ...
const HUE_BINS = 12;

// Frames grabbed at once: each is a few seconds of ffmpeg seeking the stream.
const PARALLEL_GRABS = 4;
// A grab normally takes 5-10 s. One taking this long is stuck: it is killed
// and retried with a fresh URL.
const GRAB_TIMEOUT_MS = 90 * 1000;

// Where full-size frames are kept (git-ignored): header-image material.
export const ARCHIVE_DIR = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '../../thumbnail-archive',
);

// Saved thumbnails: 16:9 like the site's cards, small enough to commit.
const OUTPUT_WIDTH = 640;

/** One pixel's colour as [hue 0-360, saturation 0-1, value 0-1]. */
export function rgbToHsv(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    let h = 0;
    if (d) {
        if (max === r) h = ((g - b) / d) % 6;
        else if (max === g) h = (b - r) / d + 2;
        else h = (r - g) / d + 4;
    }
    return [(h * 60 + 360) % 360, max ? d / max : 0, max];
}

/**
 * Describes a frame by its most common vivid hue and its brightness.
 * @param {Buffer} pixels rgb24, SAMPLE_WIDTH x SAMPLE_HEIGHT
 * @returns {{ hue: number, dominant: number, border: number, brightness: number }}
 *   hue: centre of the most common vivid hue slice, in degrees;
 *   dominant / border: the share of the frame / its border in that slice;
 *   brightness: the frame's mean value, 0 (black) to 1.
 */
export function scoreFrame(pixels) {
    const bins = new Array(HUE_BINS).fill(0);
    const borderBins = new Array(HUE_BINS).fill(0);
    let borderPixels = 0;
    let brightness = 0;
    for (let y = 0; y < SAMPLE_HEIGHT; y++) {
        for (let x = 0; x < SAMPLE_WIDTH; x++) {
            const i = (y * SAMPLE_WIDTH + x) * 3;
            const [h, s, v] = rgbToHsv(pixels[i], pixels[i + 1], pixels[i + 2]);
            const onBorder =
                x < BORDER ||
                y < BORDER ||
                x >= SAMPLE_WIDTH - BORDER ||
                y >= SAMPLE_HEIGHT - BORDER;
            brightness += v;
            if (onBorder) borderPixels++;
            if (s > VIVID_SATURATION && v > VIVID_BRIGHTNESS) {
                // Shift by half a slice so pure red (0 and 359 degrees) share one.
                const bin = Math.floor(((h + 180 / HUE_BINS) % 360) / (360 / HUE_BINS));
                bins[bin]++;
                if (onBorder) borderBins[bin]++;
            }
        }
    }
    const top = bins.indexOf(Math.max(...bins));
    const total = SAMPLE_WIDTH * SAMPLE_HEIGHT;
    return {
        hue: top * (360 / HUE_BINS),
        dominant: bins[top] / total,
        border: borderBins[top] / borderPixels,
        brightness: brightness / total,
    };
}

/** Whether a scored frame is a title card or a black screen, not racing. */
export function isTitleCard({ dominant, border, brightness }) {
    if (brightness < BLACK_SCREEN) return true;
    return dominant >= TITLE_CARD_SHARE && border >= TITLE_CARD_SHARE;
}

/** One line for logs: e.g. "hue 0°: 0.74 of frame, 0.86 of border; brightness 0.53". */
export function describeScore({ hue, dominant, border, brightness }) {
    return `hue ${hue}°: ${dominant.toFixed(2)} of frame, ${border.toFixed(2)} of border; brightness ${brightness.toFixed(2)}`;
}

/**
 * Why a thumbnail won't do, or null if it will.
 * @param {object} score from scoreFrame.
 * @param {object | null} cars from carStats; null when there is no detector.
 * @param {'off' | 'empty' | 'lonely'} carLine
 * @returns {'title-card' | 'no-cars' | 'one-car' | null}
 */
export function thumbnailFailure(score, cars, carLine) {
    if (isTitleCard(score)) return 'title-card';
    return carFailure(cars, carLine);
}

/** The ?t= of a YouTube URL, in seconds, or 0. */
export function startSecondsFromUrl(url) {
    const m = url.match(/[?&]t=(\d+)/);
    return m ? Number(m[1]) : 0;
}

/** e.g. ('26S4', 10, 'ROAD_AMERICA') -> '26s4-r10-road-america.jpg' */
export function thumbFileName(seasonId, roundNumber, trackKey) {
    const track = trackKey.toLowerCase().replace(/_/g, '-');
    return `${seasonId.toLowerCase()}-r${roundNumber}-${track}.jpg`;
}

// --- The parts that run tools -------------------------------------------

export function checkFfmpegAvailable() {
    return spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status === 0;
}

/**
 * Decodes an image to SAMPLE_WIDTH x SAMPLE_HEIGHT rgb24.
 * @param {string} file
 * @param {boolean} letterboxed YouTube's hq1-hq3 are 480x360 with the 16:9
 *   picture in the middle; crop the bars off so they don't count.
 */
export function readSample(file, letterboxed = false) {
    const crop = letterboxed ? 'crop=iw:iw*9/16,' : '';
    return execFileSync(
        'ffmpeg',
        [
            '-loglevel',
            'error',
            '-i',
            file,
            '-vf',
            `${crop}scale=${SAMPLE_WIDTH}:${SAMPLE_HEIGHT}:flags=area`,
            '-f',
            'rawvideo',
            '-pix_fmt',
            'rgb24',
            '-',
        ],
        { maxBuffer: 1 << 20 },
    );
}

/**
 * ffmpeg arguments to save the 16:9 picture from inside YouTube's letterboxed
 * hq1-hq3 frame. High quality: at ffmpeg's default JPEG quality, the detector
 * missed borderline cars it found in the experiment's frames.
 */
export function cropLetterboxArgs(src, dest) {
    return ['-loglevel', 'error', '-y', '-i', src, '-vf', 'crop=iw:iw*9/16', '-q:v', '2', dest];
}

export function cropLetterbox(src, dest) {
    execFileSync('ffmpeg', cropLetterboxArgs(src, dest));
}

/** Downloads YouTube's own hq3 frame for a video. */
export async function downloadYouTubeThumb(videoId, dest) {
    const res = await fetch(`https://img.youtube.com/vi/${videoId}/hq3.jpg`);
    if (!res.ok) throw new Error(`hq3 for ${videoId}: HTTP ${res.status}`);
    writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
}

/**
 * A direct URL to the best video stream (up to 1440p on recent broadcasts),
 * for ffmpeg to seek in, and
 * the video's length in seconds (null when YouTube doesn't say).
 */
// When YouTube refuses the normal client, ask as this one: with the PO-token
// add-on (see docs/setup-scripts.md) it still gets a stream, at 360p. Fine
// for a 640-wide site thumbnail; the archive just gets smaller frames.
export const FALLBACK_CLIENT = 'mweb';

export function streamInfoArgs(videoUrl, client = null) {
    return [
        '--quiet',
        '--no-warnings',
        ...(client ? ['--extractor-args', `youtube:player_client=${client}`] : []),
        // Only a direct file: ffmpeg seeks in it with HTTP range requests. An
        // HLS playlist (m3u8, what "best" can be at 1440p) can't be seeked,
        // so a frame 40 minutes in meant downloading 40 minutes of video.
        '-f',
        'bv*[protocol=https]',
        '--print',
        'duration',
        '--print',
        'url',
        videoUrl.replace(/[?&]t=\d+/, ''),
    ];
}

export function streamInfo(videoUrl, client = null) {
    const out = execFileSync('yt-dlp', streamInfoArgs(videoUrl, client), { encoding: 'utf8' });
    const [durationLine, stream] = out.trim().split('\n');
    const duration = Number(durationLine);
    return { stream, duration: Number.isFinite(duration) && duration > 0 ? duration : null };
}

// Frames are kept at full size and high quality, for the archive.
function grabArgs(stream, seconds, dest) {
    return [
        '-loglevel',
        'error',
        '-y',
        '-ss',
        String(seconds),
        '-i',
        stream,
        '-frames:v',
        '1',
        '-q:v',
        '2',
        dest,
    ];
}

/** Saves the site's copy of a picked frame: OUTPUT_WIDTH wide. */
export function saveSiteThumb(src, dest) {
    execFileSync('ffmpeg', [
        '-loglevel',
        'error',
        '-y',
        '-i',
        src,
        '-vf',
        `scale=${OUTPUT_WIDTH}:-2`,
        '-q:v',
        '4',
        dest,
    ]);
}

/**
 * Saves one frame of the stream as a JPEG. ffmpeg seeks with HTTP range
 * requests, so it fetches a few megabytes, not the whole broadcast.
 */
export function grabFrame(stream, seconds, dest) {
    execFileSync('ffmpeg', grabArgs(stream, seconds, dest));
}

function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

/** One short line for an ffmpeg or yt-dlp failure, without the signed stream URL. */
export function shortError(err) {
    const lines = (err.stderr?.toString() || err.message || String(err))
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
    return (lines.at(-1) ?? 'unknown error').replace(/https?:\/\/\S+/g, '<stream URL>');
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Grabs a frame at each time, PARALLEL_GRABS at once. YouTube sometimes
 * refuses a stream URL for a while (HTTP 403), so frames that fail are retried
 * with a fresh URL after a pause.
 * @param {number[]} times
 * @param {object} io getStream() -> URL (a fresh one on each call after the
 *   first); grabOne(stream, seconds) -> file.
 * @returns {Promise<{ file: string, seconds: number }[]>} the frames that
 *   worked, by time.
 */
export async function grabFrames(
    times,
    {
        getStream,
        grabOne,
        retries = 2,
        wait = () => sleep(5000),
        log = () => {},
        progress = quietProgress,
        signal,
    },
) {
    const frames = [];
    const bar = progress.bar('  Grabbing frames', times.length);
    let todo = times;
    for (let attempt = 0; attempt <= retries && todo.length > 0; attempt++) {
        if (attempt > 0) {
            log(`  ${todo.length} frames failed; retrying with a fresh stream URL in 5 s...`);
            await wait();
        }
        let stream;
        try {
            stream = await getStream(attempt);
        } catch (err) {
            log(`  ${shortError(err)}`);
            continue;
        }
        const failed = [];
        let lastError = '';
        for (let i = 0; i < todo.length; i += PARALLEL_GRABS) {
            const batch = todo.slice(i, i + PARALLEL_GRABS).map(async (seconds) => {
                try {
                    frames.push({ file: await grabOne(stream, seconds, signal), seconds });
                    bar.tick();
                } catch (err) {
                    failed.push(seconds);
                    lastError = shortError(err);
                }
            });
            await Promise.all(batch);
        }
        if (failed.length > 0) log(`  ${lastError}`);
        todo = failed.sort((x, y) => x - y);
        if (signal?.aborted) break;
    }
    bar.done();
    return frames.sort((x, y) => x.seconds - y.seconds);
}

/**
 * Grabs FRAME_COUNT frames from the middle of the race and scores them.
 * Title cards are dropped; with a detector, each frame gets its car stats.
 * @returns {Promise<{ file: string, seconds: number, score: object, cars: object | null }[]>}
 */
export async function grabCandidates(
    videoUrl,
    tempDir,
    { detector = null, log = () => {}, progress = quietProgress, signal } = {},
) {
    const finding = progress.step('  Finding the video stream');
    let first;
    try {
        first = streamInfo(videoUrl);
        finding.done();
    } catch {
        first = streamInfo(videoUrl, FALLBACK_CLIENT);
        finding.done('refused; using a lower-quality stream');
    }
    const times = middleOutTimes(startSecondsFromUrl(videoUrl), first.duration);
    log(
        `  Grabbing ${times.length} frames from ${formatTime(times[0])} to ${formatTime(times.at(-1))}...`,
    );
    const retries = 2;
    const frames = await grabFrames(times, {
        // First the stream already found, then a fresh one; the last try
        // steps down to the fallback client, in case YouTube is blocking.
        getStream: async (attempt) => {
            if (attempt === 0) return first.stream;
            if (attempt < retries) return streamInfo(videoUrl).stream;
            log('  Trying a lower-quality stream...');
            return streamInfo(videoUrl, FALLBACK_CLIENT).stream;
        },
        retries,
        grabOne: async (stream, seconds, grabSignal) => {
            const file = path.join(tempDir, `frame-${seconds}.jpg`);
            await execFileAsync('ffmpeg', grabArgs(stream, seconds, file), {
                timeout: GRAB_TIMEOUT_MS,
                signal: grabSignal,
            });
            return file;
        },
        log,
        progress,
        signal,
    });
    const candidates = await scoreCandidates(frames, { detector, log, progress });
    log(`  ${candidates.length} of ${times.length} frames show racing.`);
    return candidates;
}

/**
 * Car stats for one image, or null when the detector fails on it (logged), so
 * one bad image can't stop a run: the thumbnail is then judged on colour only.
 */
export async function safeCarStats(detector, file, log = () => {}) {
    try {
        return carStats(await detector.detect(file));
    } catch (err) {
        log(`  Car check failed on ${path.basename(file)}: ${err.message}`);
        return null;
    }
}

/**
 * Scores grabbed frames, dropping title cards and any frame that can't be
 * read or detected (logged).
 * @returns {Promise<{ file: string, seconds: number, score: object, cars: object | null }[]>}
 */
export async function scoreCandidates(
    frames,
    {
        detector = null,
        score = (file) => scoreFrame(readSample(file)),
        log = () => {},
        progress = quietProgress,
    } = {},
) {
    const candidates = [];
    const bar = detector ? progress.bar('  Counting cars', frames.length) : quietProgress.bar();
    for (const frame of frames) {
        const { file, seconds } = frame;
        bar.tick();
        let frameScore;
        try {
            frameScore = score(file);
        } catch (err) {
            log(`  frame at ${formatTime(seconds)}: ${err.message}`);
            continue;
        }
        if (isTitleCard(frameScore)) continue;
        let cars = null;
        if (detector) {
            cars = await safeCarStats(detector, file, log);
            if (!cars) continue;
        }
        candidates.push({ ...frame, score: frameScore, cars });
    }
    bar.done();
    return candidates;
}

/** e.g. ('/a', '26S4', 10, 'ROAD_AMERICA') -> '/a/26S4/r10-road-america' */
export function archiveFolder(root, seasonId, roundNumber, trackKey) {
    return path.join(
        root,
        seasonId,
        `r${roundNumber}-${trackKey.toLowerCase().replace(/_/g, '-')}`,
    );
}

/** e.g. 'cars-14 1h02m15s.jpg'; the count first, so busy frames sort together. */
export function archiveFileName(seconds, cars) {
    const h = Math.floor(seconds / 3600);
    const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
    const sec = String(seconds % 60).padStart(2, '0');
    const time = `${h}h${m}m${sec}s.jpg`;
    return cars ? `cars-${String(cars.count).padStart(2, '0')} ${time}` : time;
}

/** Replaces a broadcast's archive folder with these frames and their sheet. */
function archiveFrames(candidates, folder, makeSheet) {
    rmSync(folder, { recursive: true, force: true });
    mkdirSync(folder, { recursive: true });
    for (const c of candidates)
        copyFileSync(c.file, path.join(folder, archiveFileName(c.seconds, c.cars)));
    makeSheet(sheetTiles(candidates), path.join(folder, 'sheet.jpg'));
}

/**
 * The broadcasts to check: those with a YouTube video, no thumbnail of their
 * own, and not on the keep list, optionally narrowed to a season and round.
 * @param {{ id: string, entries: object[] }[]} blocks from parseSeasonBlocks.
 * @returns {{ seasonId: string, index: number, trackKey: string, url: string }[]}
 */
export function thumbnailTargets(blocks, { seasonId = null, round = null, keep = new Set() } = {}) {
    const targets = [];
    for (const block of blocks) {
        if (seasonId && block.id.toUpperCase() !== seasonId.toUpperCase()) continue;
        block.entries.forEach((entry, index) => {
            if (round && index + 1 !== round) return;
            const id = entry.url && youTubeId(entry.url);
            if (id && !entry.thumb && !keep.has(id)) {
                targets.push({
                    seasonId: block.id,
                    index,
                    trackKey: entry.trackKey,
                    url: entry.url,
                });
            }
        });
    }
    return targets;
}

export function youTubeId(url) {
    const m = url.match(/(?:youtu\.be\/|[?&]v=|embed\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : null;
}

/**
 * The verdict on one thumbnail: its colour score, its cars (with a detector)
 * and, when it fails only for want of cars, how scenic it is. A scenic shot
 * at SCENIC_LINE or above passes; title cards never get that chance.
 * force (the person running the script disagrees with a pass) fails it.
 * @returns {Promise<{ score: object, cars: object | null, scenic: number | null,
 *   reason: string | null }>}
 */
export async function judgeThumbnail(
    file,
    {
        trackKey,
        detector = null,
        sceneScorer = null,
        carLine = 'empty',
        force = false,
        crop = cropLetterbox,
        scoreThumb = (f) => scoreFrame(readSample(f, true)),
        log = () => {},
    },
) {
    const score = scoreThumb(file);
    let cars = null;
    let scenic = null;
    const cropped = file.replace(/\.jpg$/, '-16x9.jpg');
    if (detector && carLine !== 'off' && !isTitleCard(score)) {
        try {
            crop(file, cropped);
            cars = await safeCarStats(detector, cropped, log);
        } catch (err) {
            log(`  Car check failed: ${err.message}`);
        }
    }
    let reason = thumbnailFailure(score, cars, carLine);
    if ((reason === 'no-cars' || reason === 'one-car') && sceneScorer) {
        scenic = await sceneScorer.score(cropped, trackKey);
        if (scenic !== null && scenic >= SCENIC_LINE) reason = null;
    }
    return { score, cars, scenic, reason: reason ?? (force ? 'forced' : null) };
}

/**
 * What add-broadcast says when YouTube's thumbnail passes, or null for a
 * scenic shot (checkBroadcastThumbnail has already said why it was kept).
 */
export function passMessage(result) {
    return result.scenic === null ? '  It shows racing; keeping it.' : null;
}

/**
 * Checks YouTube's own thumbnail for a broadcast. If it fails (a title card,
 * or with a detector too few cars), grabs frames from the race and lets
 * `choose` decide: a frame, keep YouTube's, the automatic pick, or skip.
 * @param {object} options
 * @param {object | null} [options.detector] from loadCarDetector.
 * @param {object | null} [options.sceneScorer] from createSceneScorer: keeps a
 *   no-car thumbnail that is a scenic shot.
 * @param {'off' | 'empty' | 'lonely'} [options.carLine]
 * @param {Function} [options.choose] interactiveChooser() or autoChooser.
 * @param {boolean} [options.force] offer frames even when the thumbnail passes.
 * @returns {Promise<{ status: 'ok' | 'fixed' | 'kept' | 'skipped' | 'unfixed',
 *   reason?: string, thumb?: string, score: object, cars: object | null,
 *   scenic: number | null }>}
 *   thumb is the path to put in broadcasts.ts, e.g. '/custom-thumbs/26s4-r10-road-america.jpg'.
 */
export async function checkBroadcastThumbnail(
    videoUrl,
    {
        seasonId,
        roundNumber,
        trackKey,
        publicDir,
        tempDir,
        detector = null,
        sceneScorer = null,
        carLine = 'empty',
        choose = autoChooser,
        keepPath = KEEP_PATH,
        grab = grabCandidates,
        download = downloadYouTubeThumb,
        scoreThumb = (file) => scoreFrame(readSample(file, true)),
        crop = cropLetterbox,
        saveThumb = saveSiteThumb,
        archiveRoot = null,
        archiveAlways = false,
        force = false,
        makeSheet = makeContactSheet,
        progress = quietProgress,
        signal,
        log = () => {},
    },
) {
    const id = youTubeId(videoUrl);
    if (!id) throw new Error(`No YouTube id in ${videoUrl}`);

    const hq3 = path.join(tempDir, `${id}.jpg`);
    let verdict;
    try {
        await download(id, hq3);
        verdict = await judgeThumbnail(hq3, {
            trackKey,
            detector,
            sceneScorer,
            carLine,
            force,
            crop,
            scoreThumb,
            log,
        });
    } catch (err) {
        // A video that has only just finished processing often has no hq3
        // yet (HTTP 404): treat it as a failed thumbnail and offer frames.
        log(`  YouTube's thumbnail isn't available (${shortError(err)}).`);
        verdict = { score: null, cars: null, scenic: null, reason: 'no-thumbnail' };
    }
    const { score, cars, scenic, reason } = verdict;
    if (!reason && scenic !== null) {
        log(
            `  YouTube's thumbnail has no cars but is a scenic shot (${scenic.toFixed(2)}): keeping it.`,
        );
    }
    if (!reason && !(archiveRoot && archiveAlways)) return { status: 'ok', score, cars, scenic };

    if (reason && score) {
        const carsNote = cars ? `, ${cars.count} ${cars.count === 1 ? 'car' : 'cars'}` : '';
        log(`  YouTube's thumbnail failed: ${reason} (${describeScore(score)}${carsNote}).`);
    }
    const frameDir = path.join(tempDir, `${id}-frames`);
    mkdirSync(frameDir, { recursive: true });
    const candidates = await grab(videoUrl, frameDir, {
        seasonId,
        roundNumber,
        trackKey,
        detector: carLine === 'off' ? null : detector,
        log,
        progress,
        signal,
    });
    if (archiveRoot && candidates.length > 0) {
        const folder = archiveFolder(archiveRoot, seasonId, roundNumber, trackKey);
        archiveFrames(candidates, folder, makeSheet);
        log(`  Archived ${candidates.length} frames in ${path.relative(process.cwd(), folder)}/`);
    }
    if (!reason) return { status: 'ok', score, cars, scenic };
    if (candidates.length === 0) return { status: 'unfixed', reason, score, cars, scenic };

    const title = `${seasonId} R${roundNumber} ${trackKey.toLowerCase().replace(/_/g, '-')}`;
    const answer = await choose(candidates, { title, reason, tempDir: frameDir });
    if (answer.kind === 'skip') return { status: 'skipped', reason, score, cars, scenic };
    if (answer.kind === 'keep') {
        addToKeepList(id, title, keepPath);
        return { status: 'kept', reason, score, cars, scenic };
    }
    const picked =
        answer.kind === 'frame' ? candidates[answer.index] : autoPick(candidates, carLine);
    if (!picked) return { status: 'unfixed', reason, score, cars, scenic };

    const name = thumbFileName(seasonId, roundNumber, trackKey);
    const dest = path.join(publicDir, 'custom-thumbs', name);
    mkdirSync(path.dirname(dest), { recursive: true });
    saveThumb(picked.file, dest);
    log(`  Using the frame at ${formatTime(picked.seconds)}.`);
    return { status: 'fixed', reason, thumb: `/custom-thumbs/${name}`, score, cars, scenic };
}
