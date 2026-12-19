// Frames for the replacement-thumbnail sheet from a downloaded race: the
// pace lap (no timing tower, packs of cars: the best scenic shots) and bursts
// from the race. Measured on 26S4 R9-R12; see
// docs/superpowers/specs/2026-12-18-download-and-pick-design.md.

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
