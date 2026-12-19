// Counts the cars in an object detector's output (DETR, see car-detector.mjs).
// Every rule here came from looking at real GSRC thumbnails; the evidence is in
// docs/superpowers/specs/2026-12-18-thumbnail-car-check-design.md.

// COCO has no "race car", and sim cars get odd labels (a Nissan came out as a
// "train" at 0.95, prototypes as "airplane"), so any vehicle counts.
export const VEHICLE_LABELS = new Set([
    'car',
    'truck',
    'bus',
    'train',
    'airplane',
    'boat',
    'motorcycle',
]);

// Below 0.5, the boxes were mostly shadows, kerbs and signage.
export const MIN_SCORE = 0.5;

// The same car often gets both a "car" and a "truck" box; above this overlap
// they are one car. Side-by-side cars overlap far less.
export const MERGE_IOU = 0.6;

// The GSRC / Kamel GT logo in the top-left corner was detected as a car.
// A box wholly inside this corner is ignored.
export const LOGO_CORNER = { x: 0.22, y: 0.16 };

// A box around (nearly) the whole frame is not a car.
export const MAX_BOX_AREA = 0.9;

// A box this close to an edge is cut off by the frame.
export const CUT_MARGIN = 0.01;

// When ranking frames by car count, counts above this are treated as equal:
// the highest counts are nearly all pace laps and starts.
export const COUNT_CAP = 12;

// Car fill: how much of the frame the cars fill. Cars under FILL_MIN are
// specks (parked cars in an aerial shot of the car park); each car counts at
// most FILL_CAP, so one close-up can't outrank a pack.
export const FILL_MIN = 0.002;
export const FILL_CAP = 0.02;

function area(b) {
    const w = Math.min(1, b.xmax) - Math.max(0, b.xmin);
    const h = Math.min(1, b.ymax) - Math.max(0, b.ymin);
    return Math.max(0, w) * Math.max(0, h);
}

function iou(a, b) {
    const inter = area({
        xmin: Math.max(a.xmin, b.xmin),
        ymin: Math.max(a.ymin, b.ymin),
        xmax: Math.min(a.xmax, b.xmax),
        ymax: Math.min(a.ymax, b.ymax),
    });
    return inter / (area(a) + area(b) - inter);
}

function inLogoCorner(b) {
    return b.xmax < LOGO_CORNER.x && b.ymax < LOGO_CORNER.y;
}

/** The detections that count as separate cars, most confident first. */
export function countedCars(detections) {
    const kept = [];
    const vehicles = detections
        .filter((d) => VEHICLE_LABELS.has(d.label) && d.score >= MIN_SCORE)
        .sort((a, b) => b.score - a.score);
    for (const d of vehicles) {
        if (inLogoCorner(d.box) || area(d.box) > MAX_BOX_AREA) continue;
        if (!kept.some((k) => iou(k.box, d.box) > MERGE_IOU)) kept.push(d);
    }
    return kept;
}

/** The share of the frame filled by visible cars (see FILL_MIN, FILL_CAP). */
export function carFill(detections) {
    return countedCars(detections)
        .map((c) => area(c.box))
        .filter((a) => a >= FILL_MIN)
        .reduce((sum, a) => sum + Math.min(a, FILL_CAP), 0);
}

/**
 * @returns {{ count: number, largestShare: number, largestCut: boolean, fill: number }}
 *   largestShare is the biggest car's share of the frame; largestCut says
 *   whether that car touches the frame edge.
 */
export function carStats(detections) {
    const cars = countedCars(detections);
    if (cars.length === 0) return { count: 0, largestShare: 0, largestCut: false, fill: 0 };
    const largest = cars.reduce((a, b) => (area(b.box) > area(a.box) ? b : a));
    const { xmin, ymin, xmax, ymax } = largest.box;
    const largestCut =
        xmin <= CUT_MARGIN ||
        ymin <= CUT_MARGIN ||
        xmax >= 1 - CUT_MARGIN ||
        ymax >= 1 - CUT_MARGIN;
    return {
        count: cars.length,
        largestShare: area(largest.box),
        largestCut,
        fill: carFill(detections),
    };
}

/**
 * Whether a frame has too few cars for the chosen line.
 * @param {object | null} stats from carStats; null when there is no detector.
 * @param {'off' | 'empty' | 'lonely'} line empty fails 0 cars; lonely fails 1 or fewer.
 * @returns {'no-cars' | 'one-car' | null}
 */
export function carFailure(stats, line) {
    if (!stats || line === 'off') return null;
    if (stats.count === 0) return 'no-cars';
    if (line === 'lonely' && stats.count === 1) return 'one-car';
    return null;
}
