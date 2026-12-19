// The scenic-shot check: GSRC's pre-race cameras show the track itself (the
// Road America arch, a wide view of the Nürburgring) with no cars, and those
// make some of the best thumbnails. CLIP, run by the optional vision package,
// scores a frame against descriptions of a scenic shot and of the things a
// no-car frame usually is instead (webcams, results tables, cockpits).
//
// Measured on 44 no-car frames marked by Jamie (working-data/vision-lab/scenic):
// AUC 0.96 with the track's name as a bonus label; at 0.85 no webcam (max
// 0.01) or results table (max 0.16) comes near passing.

import * as trackData from '../../src/data/track-data.js';

export const SCENIC_LINE = 0.85;

export const SCENIC_LABELS = [
    'a scenic view of a race track',
    'a landmark beside a race track',
    'a wide view of a race circuit and the countryside',
];

export const OTHER_LABELS = [
    'a person on a webcam',
    'several people on video calls',
    'a table of race results',
    'a list of names on a screen',
    'the inside of a race car cockpit',
    'a close-up of a race car',
    'a title card graphic',
    'an empty grey road',
];

/** The track's name as a sign would show it: its title without the layout. */
export function signName(trackKey, tracks = trackData) {
    const title = tracks[trackKey]?.title ?? trackKey.replace(/_/g, ' ');
    return title.split(' - ')[0].toUpperCase();
}

/** The labels for one CLIP call: the scenic ones (with the sign) first. */
export function sceneLabels(trackKey, tracks = trackData) {
    const scenic = [...SCENIC_LABELS, `a sign that says ${signName(trackKey, tracks)}`];
    return { scenic, all: [...scenic, ...OTHER_LABELS] };
}

/** How much of CLIP's verdict went to the scenic labels, 0 to 1. */
export function scenicScore(output, scenic) {
    return output.filter((o) => scenic.includes(o.label)).reduce((sum, o) => sum + o.score, 0);
}
