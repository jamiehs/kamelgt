// Frames for the replacement-thumbnail sheet from a downloaded race: the
// pace lap (no timing tower, packs of cars: the best scenic shots) and bursts
// from the race. Measured on 26S4 R9-R12; see
// docs/superpowers/specs/2026-12-18-download-and-pick-design.md.

import path from 'path';

import { middleOutTimes } from './frame-picker.mjs';
import { quietProgress } from './progress.mjs';
import {
    downloadRaceVideo,
    extractFrame,
    readRgb,
    videoDuration,
    videoPath,
} from './race-video.mjs';
import {
    grabCandidates,
    isTitleCard,
    readSample,
    safeCarStats,
    scoreCandidates,
    scoreFrame,
    shortError,
    startSecondsFromUrl,
} from './thumbnail.mjs';

// Seconds after the URL's ?t= to look for the red "Starting grid" cards.
export const CARD_SCAN = { from: 500, to: 1300, step: 10 };
// On the pace lap the picture changes slowly: 1 s of racing changes as much
// as 3-5 s of pace lap, and frames stop getting more different at ~15 s.
export const PACE_STEP = 5;
export const PACE_MAX = 400;
export const PACE_GAP = 20;
export const PACE_PICKS = 4;
// Share of red pixels in the timing tower's strip above which it is showing.
// Pace-lap frames measured at most 0.024.
export const TOWER_LINE = 0.05;
export const BURSTS = 4;
export const BURST_SIZE = 4;

/**
 * How much of the timing tower's strip (left edge: x 1-11 %, y 15-75 %) is
 * the tower's red.
 * @param {Buffer} rgb rgb24 pixels, width x height.
 */
export function towerShare(rgb, width, height) {
    let red = 0;
    let all = 0;
    for (let y = Math.floor(height * 0.15); y < height * 0.75; y++) {
        for (let x = Math.floor(width * 0.01); x < width * 0.11; x++) {
            const i = (y * width + x) * 3;
            all++;
            if (rgb[i] > 140 && rgb[i + 1] < 90 && rgb[i + 2] < 90) red++;
        }
    }
    return all ? red / all : 0;
}

/**
 * Where the grid cards end: from the first card, the first scan that is
 * clear and followed by another clear scan (a single clear scan is the red
 * wipe between two cards).
 * @param {{ seconds: number, card: boolean }[]} scans in time order.
 * @returns {number | null}
 */
export function gridEnd(scans) {
    const first = scans.findIndex((s) => s.card);
    if (first < 0) return null;
    for (let i = first; i < scans.length - 1; i++) {
        if (!scans[i].card && !scans[i + 1].card) return scans[i].seconds;
    }
    return null;
}

/**
 * The best frames by rank, each at least `gap` seconds from those already
 * kept, in time order.
 * @template {{ seconds: number, rank: number }} F
 * @param {F[]} frames
 * @returns {F[]}
 */
export function spreadPicks(frames, count = PACE_PICKS, gap = PACE_GAP) {
    const kept = [];
    for (const f of [...frames].sort((a, b) => b.rank - a.rank || a.seconds - b.seconds)) {
        if (kept.length === count) break;
        if (kept.every((k) => Math.abs(k.seconds - f.seconds) >= gap)) kept.push(f);
    }
    return kept.sort((a, b) => a.seconds - b.seconds);
}

/** Each start and the next size-1 seconds: bursts a second apart. */
export function burstTimes(starts, size = BURST_SIZE) {
    return starts.flatMap((s) => Array.from({ length: size }, (_, i) => s + i));
}

function clock(seconds) {
    const m = Math.floor(seconds / 60);
    return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

const REAL_IO = {
    videoPath,
    download: (url, dest, options) => downloadRaceVideo(url, dest, options),
    duration: videoDuration,
    extract: extractFrame,
    isCard: (file) => isTitleCard(scoreFrame(readSample(file))),
    tower: (file) => towerShare(readRgb(file, 160, 90), 160, 90),
    score: (file) => scoreFrame(readSample(file)),
    random: Math.random,
    stream: grabCandidates,
};

/**
 * Finds the pace lap: scans for the end of the grid cards, then takes a
 * frame every PACE_STEP seconds until the timing tower shows twice in a row.
 * @returns {Promise<{ start: number, frames: { seconds: number, file: string }[] } | null>}
 *   frames are full size and tower-free; null when there are no cards or no
 *   tower-free frames after them.
 */
export async function findPaceLap(video, t, dir, io) {
    const scans = [];
    let start = null;
    for (let s = t + CARD_SCAN.from; s <= t + CARD_SCAN.to && start === null; s += CARD_SCAN.step) {
        const file = io.extract(video, s, path.join(dir, `card-${s}.jpg`), 320);
        scans.push({ seconds: s, card: io.isCard(file) });
        start = gridEnd(scans);
    }
    if (start === null) return null;
    const frames = [];
    let towerRun = 0;
    for (let s = start; s <= start + PACE_MAX; s += PACE_STEP) {
        const file = io.extract(video, s, path.join(dir, `pace-${s}.jpg`));
        if (io.tower(file) > TOWER_LINE) {
            if (++towerRun >= 2) break;
            continue;
        }
        towerRun = 0;
        frames.push({ seconds: s, file });
    }
    return frames.length > 0 ? { start, frames } : null;
}

/**
 * The P row: with a detector, the PACE_PICKS frames with the most car fill,
 * PACE_GAP apart; without, the pace lap every PACE_GAP seconds.
 */
export async function paceRow(lap, { detector, log = () => {}, progress = quietProgress }) {
    if (!detector) {
        return lap.frames
            .filter((f) => (f.seconds - lap.start) % PACE_GAP === 0)
            .slice(0, PACE_PICKS);
    }
    const bar = progress.bar('  Checking the pace lap', lap.frames.length);
    const ranked = [];
    for (const f of lap.frames) {
        const cars = await safeCarStats(detector, f.file, log);
        ranked.push({ ...f, rank: cars?.fill ?? 0 });
        bar.tick();
    }
    bar.done();
    return spreadPicks(ranked).map(({ seconds, file }) => ({ seconds, file }));
}

/**
 * Candidates for the replacement thumbnail from the downloaded race: the P
 * row (pace lap) first, then BURSTS bursts of BURST_SIZE frames a second
 * apart, scored as grabCandidates scores its frames. Same contract as
 * grabCandidates; when the download fails, it streams frames instead.
 * @param {object} options seasonId, roundNumber and trackKey name the video.
 */
export async function grabFromVideo(
    videoUrl,
    tempDir,
    {
        seasonId,
        roundNumber,
        trackKey,
        detector = null,
        log = () => {},
        progress = quietProgress,
        signal,
        io: ioOverrides = {},
    } = {},
) {
    const io = { ...REAL_IO, ...ioOverrides };
    let video;
    try {
        video = await io.download(videoUrl, io.videoPath(seasonId, roundNumber, trackKey), {
            progress,
            signal,
        });
    } catch (err) {
        if (signal?.aborted) throw err;
        log(`  Download failed (${shortError(err)}); streaming frames instead.`);
        return io.stream(videoUrl, tempDir, { detector, log, progress, signal });
    }
    const duration = io.duration(video);
    if (duration === null) {
        // Kept, not deleted: delete working-data/videos/<file> to download again.
        log(`  The video can't be read (${path.basename(video)}); streaming frames instead.`);
        return io.stream(videoUrl, tempDir, { detector, log, progress, signal });
    }
    const t = startSecondsFromUrl(videoUrl);
    const step = progress.step('  Finding the pace lap');
    let lap = null;
    try {
        lap = await findPaceLap(video, t, tempDir, io);
    } catch (err) {
        log(`  Pace lap: ${shortError(err)}`);
    }
    step.done(lap ? 'found' : 'not found');
    let pace = [];
    if (lap) {
        log(
            `  Pace lap: ${clock(lap.start)} to ${clock(lap.frames.at(-1).seconds)}, ${lap.frames.length} frames checked.`,
        );
        pace = (await paceRow(lap, { detector, log, progress })).map((f) => ({ ...f, row: 0 }));
    } else {
        log('  Pace lap not found; showing race frames only.');
    }
    const times = burstTimes(middleOutTimes(t, duration, BURSTS, io.random));
    const bursts = [];
    for (const [i, s] of times.entries()) {
        try {
            bursts.push({
                seconds: s,
                file: io.extract(video, s, path.join(tempDir, `frame-${s}.jpg`)),
                row: 1 + Math.floor(i / BURST_SIZE),
            });
        } catch (err) {
            log(`  frame at ${clock(s)}: ${shortError(err)}`);
        }
    }
    const frames = [...pace, ...bursts];
    const candidates = await scoreCandidates(frames, { detector, log, progress, score: io.score });
    log(`  ${candidates.length} of ${frames.length} frames show racing.`);
    return candidates;
}
