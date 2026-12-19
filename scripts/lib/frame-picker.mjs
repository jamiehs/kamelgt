// Picks a replacement thumbnail from frames of the race: which times to grab,
// a numbered contact sheet of them, and the answer to "which one?" (a tile
// number, d = keep YouTube's, a = auto, s = skip).

import { execFileSync, spawn } from 'child_process';
import { existsSync } from 'fs';
import path from 'path';

import { carFailure, COUNT_CAP } from './car-count.mjs';
import { prompt } from './prompt.mjs';

// The URL's ?t= marks the start of qualifying; the race is on screen about
// 15 minutes later.
export const RACE_START_OFFSET = 15 * 60;
export const FRAME_COUNT = 12;
// The race length to assume when YouTube doesn't give the video's length.
export const FALLBACK_LENGTH = 60 * 60;
// A "race" shorter than this means the video is odd; use all of it instead.
const MIN_RACE_LENGTH = 10 * 60;

const TILE_WIDTH = 320;
const TILE_HEIGHT = 180;
const COLUMNS = 4;
const FONT = '/System/Library/Fonts/Supplemental/Arial Bold.ttf';

/**
 * Times to grab, "middle out": the middle half of the race, split into
 * `count` equal slots with one random time in each, so the frames are spread
 * out without falling on a fixed grid.
 * @returns {number[]} whole seconds, ascending.
 */
export function middleOutTimes(
    startSeconds,
    durationSeconds,
    count = FRAME_COUNT,
    random = Math.random,
) {
    return middleOutSlots(startSeconds, durationSeconds, count).map(({ low, high }) =>
        Math.floor(low + (high - low) * random()),
    );
}

/**
 * The slots middleOutTimes picks from: the middle half of the race, split
 * into `count` equal parts.
 * @returns {{ low: number, high: number }[]} seconds, ascending.
 */
export function middleOutSlots(startSeconds, durationSeconds, count = FRAME_COUNT) {
    let raceStart = startSeconds + RACE_START_OFFSET;
    const end = durationSeconds ?? raceStart + FALLBACK_LENGTH;
    if (end - raceStart < MIN_RACE_LENGTH) raceStart = 0;
    const length = end - raceStart;
    const low = raceStart + length / 4;
    const slot = length / 2 / count;
    return Array.from({ length: count }, (_, i) => ({
        low: low + slot * i,
        high: low + slot * (i + 1),
    }));
}

/**
 * @param {string} answer what was typed.
 * @param {number} tileCount how many tiles the sheet shows.
 * @returns {{ kind: 'frame', index: number } | { kind: 'keep' | 'auto' | 'skip' } | null}
 *   index is 0-based; null means ask again.
 */
export function parsePickAnswer(answer, tileCount) {
    const a = answer.trim().toLowerCase();
    if (a === 'd') return { kind: 'keep' };
    if (a === 'a') return { kind: 'auto' };
    if (a === 's') return { kind: 'skip' };
    if (!/^\d+$/.test(a)) return null;
    const n = Number(a);
    return n >= 1 && n <= tileCount ? { kind: 'frame', index: n - 1 } : null;
}

/**
 * The automatic choice. With car counts: drop frames that fail the car check,
 * then the most car fill wins (or, without fills, the most cars capped at
 * COUNT_CAP), ties going to the earliest.
 * Without: the median frame by time.
 * @returns {object | null} a candidate, or null when none will do.
 */
export function autoPick(candidates, carLine) {
    if (candidates.length === 0) return null;
    if (candidates.every((c) => c.cars)) {
        const ok = candidates.filter((c) => !carFailure(c.cars, carLine));
        const byFill = candidates.every((c) => typeof c.cars.fill === 'number');
        const value = byFill ? (c) => c.cars.fill : (c) => Math.min(c.cars.count, COUNT_CAP);
        return ok.sort((a, b) => value(b) - value(a) || a.seconds - b.seconds)[0] ?? null;
    }
    // The (lower) median time, so the earlier of two middle frames wins.
    const times = candidates.map((c) => c.seconds).sort((a, b) => a - b);
    const median = times[Math.floor((times.length - 1) / 2)];
    return candidates.find((c) => c.seconds === median);
}

function drawText(text, x, colour, size) {
    const font = existsSync(FONT) ? `fontfile='${FONT}':` : '';
    return (
        `drawtext=expansion=none:${font}text='${text}':x=${x}:y=h-th-8:fontsize=${size}:` +
        `fontcolor=${colour}:box=1:boxcolor=black@0.6:boxborderw=5`
    );
}

/**
 * ffmpeg arguments for a contact sheet: tiles in rows of 4, each with its
 * label bottom-left and note (e.g. "5 cars") bottom-right. A short last row
 * is filled with black tiles.
 * @param {{ file: string, label: string, note?: string }[]} tiles
 */
export function sheetArgs(tiles, dest) {
    const total = Math.ceil(tiles.length / COLUMNS) * COLUMNS;
    const args = ['-loglevel', 'error', '-y'];
    const chains = [];
    const layout = [];
    for (let i = 0; i < total; i++) {
        const tile = tiles[i];
        const steps = [];
        if (tile) {
            args.push('-i', tile.file);
            steps.push(
                `scale=${TILE_WIDTH}:${TILE_HEIGHT}:force_original_aspect_ratio=decrease`,
                `pad=${TILE_WIDTH}:${TILE_HEIGHT}:(ow-iw)/2:(oh-ih)/2`,
                drawText(tile.label, 8, 'white', 28),
            );
            if (tile.note) steps.push(drawText(tile.note, 'w-tw-8', 'yellow', 20));
        } else {
            args.push('-f', 'lavfi', '-i', `color=black:s=${TILE_WIDTH}x${TILE_HEIGHT}:d=1`);
        }
        steps.push('setsar=1', 'format=yuvj420p');
        chains.push(`[${i}:v]${steps.join(',')}[t${i}]`);
        layout.push(`${(i % COLUMNS) * TILE_WIDTH}_${Math.floor(i / COLUMNS) * TILE_HEIGHT}`);
    }
    const inputs = Array.from({ length: total }, (_, i) => `[t${i}]`).join('');
    const stack = `${inputs}xstack=inputs=${total}:layout=${layout.join('|')}`;
    args.push('-filter_complex', [...chains, stack].join(';'), '-frames:v', '1', '-q:v', '3');
    args.push(dest);
    return args;
}

export function makeContactSheet(tiles, dest) {
    execFileSync('ffmpeg', sheetArgs(tiles, dest));
}

/**
 * Contact-sheet tiles for candidates: numbered 1-N, with car counts when
 * known. When the candidates carry a row (the pace lap, then each burst),
 * each row starts a new line of the sheet and a short row ends in gaps
 * (null, drawn black), so a dropped frame doesn't shift the rows after it.
 * The numbers count only real frames.
 */
export function sheetTiles(candidates) {
    const tiles = candidates.map((c, i) => ({
        file: c.file,
        label: String(i + 1),
        note: c.cars ? `${c.cars.count} ${c.cars.count === 1 ? 'car' : 'cars'}` : '',
    }));
    if (!candidates.every((c) => typeof c.row === 'number')) return tiles;
    const laidOut = [];
    candidates.forEach((c, i) => {
        if (i > 0 && c.row !== candidates[i - 1].row) {
            while (laidOut.length % COLUMNS !== 0) laidOut.push(null);
        }
        laidOut.push(tiles[i]);
    });
    while (laidOut.length % COLUMNS !== 0) laidOut.push(null);
    return laidOut;
}

function openInViewer(file) {
    try {
        const child = spawn('open', [file], { detached: true, stdio: 'ignore' });
        child.on('error', () => {});
        child.unref();
    } catch {
        // The path is printed anyway.
    }
}

/**
 * A chooser that shows the candidates on a contact sheet and asks.
 * @returns {(candidates: object[], ctx: { title: string, reason: string, tempDir: string })
 *   => Promise<object>} resolves to a parsePickAnswer result, never null.
 */
export function interactiveChooser({ open = process.platform === 'darwin' } = {}) {
    return async (candidates, { title, reason, tempDir }) => {
        const sheet = path.join(tempDir, 'sheet.jpg');
        makeContactSheet(sheetTiles(candidates), sheet);
        console.log(`\n${title} failed: ${reason}`);
        console.log(`Sheet: ${sheet}${open ? ' (opened in Preview)' : ''}`);
        if (open) openInViewer(sheet);
        const n = candidates.length;
        for (;;) {
            const answer = parsePickAnswer(
                await prompt(`Pick 1-${n}, d = keep YouTube's, a = auto, s = skip: `),
                n,
            );
            if (answer) return answer;
            console.log(`  Type a number from 1 to ${n}, or d, a or s.`);
        }
    };
}

/** A chooser that never asks: always the automatic choice. */
export const autoChooser = async () => ({ kind: 'auto' });
