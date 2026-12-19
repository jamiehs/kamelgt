// The scenic-shot check: GSRC's pre-race cameras show the track itself (the
// Road America arch, a wide view of the Nürburgring) with no cars, and those
// make some of the best thumbnails. CLIP, run by the optional vision package,
// scores a frame against descriptions of a scenic shot and of the things a
// no-car frame usually is instead (webcams, results tables, cockpits).
//
// Measured on 44 no-car frames marked by Jamie (working-data/vision-lab/scenic):
// AUC 0.96 with the track's name as a bonus label; at 0.85 no webcam (max
// 0.01) or results table (max 0.18) comes near passing.

import { existsSync } from 'fs';
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';
import * as trackData from '../../src/data/track-data.js';

const DEFAULT_VISION_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../vision');
const MODEL = 'Xenova/clip-vit-base-patch32';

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

/**
 * Loads CLIP from the vision package (downloaded on first use, about 150 MB,
 * into scripts/vision/models). null when the package is not installed.
 */
async function loadClip(visionDir) {
    if (!existsSync(path.join(visionDir, 'node_modules/@huggingface/transformers'))) return null;
    const { pipeline, env } = await import(pathToFileURL(path.join(visionDir, 'index.mjs')).href);
    env.cacheDir = path.join(visionDir, 'models');
    return pipeline('zero-shot-image-classification', MODEL, { dtype: 'q8' });
}

/**
 * A scenic scorer that loads CLIP only when first asked, since most runs
 * never need it. score() gives null when CLIP is missing, failed to load
 * (said once) or failed on that image (said each time); the frame then
 * simply isn't rescued. onLoadStart runs once, just before loading, so a
 * script can say what the pause is.
 * @returns {{ score(file: string, trackKey: string): Promise<number | null> }}
 */
export function createSceneScorer({
    visionDir = DEFAULT_VISION_DIR,
    log = console.warn,
    load = () => loadClip(visionDir),
    onLoadStart = () => {},
} = {}) {
    let classifier;
    const classifierOnce = () => {
        classifier ??= Promise.resolve()
            .then(() => {
                onLoadStart();
                return load();
            })
            .catch((err) => {
                log(`Scenic check unavailable, CLIP failed to load: ${err.message}`);
                return null;
            });
        return classifier;
    };
    return {
        async score(file, trackKey) {
            const classify = await classifierOnce();
            if (!classify) return null;
            try {
                const { scenic, all } = sceneLabels(trackKey);
                return scenicScore(await classify(file, all), scenic);
            } catch (err) {
                log(`Scenic check failed: ${err.message}`);
                return null;
            }
        },
    };
}

/** createSceneScorer whose messages go above a progress bar. */
export function createSceneScorerShowing(progress, options = {}) {
    return createSceneScorer({
        log: (message) => progress.log(`  ${message}`),
        onLoadStart: () =>
            progress.log(
                '  Loading the scenic check (the first time, CLIP downloads about 150 MB)...',
            ),
        ...options,
    });
}
