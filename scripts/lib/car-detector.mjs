// Loads the optional car detector: DETR (facebook/detr-resnet-50, quantised)
// run by transformers.js. It lives in its own package, scripts/vision/,
// because it is about 480 MB and only the thumbnail scripts use it. Without
// it, the scripts fall back to the title-card check.

import { existsSync } from 'fs';
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';

const DEFAULT_VISION_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../vision');
const MODEL = 'Xenova/detr-resnet-50';

export const VISION_HINT = 'Car check skipped: run npm run setup-vision to enable it.';

/**
 * @returns {Promise<{ detect(file: string): Promise<object[]> } | null>} null
 *   when the vision package is not installed or fails to load. detect gives
 *   DETR's detections with boxes as fractions of the frame.
 */
export async function loadCarDetector({ visionDir = DEFAULT_VISION_DIR, log = console.warn } = {}) {
    if (!existsSync(path.join(visionDir, 'node_modules/@huggingface/transformers'))) return null;
    try {
        const { pipeline, env } = await import(
            pathToFileURL(path.join(visionDir, 'index.mjs')).href
        );
        env.cacheDir = path.join(visionDir, 'models');
        const detector = await pipeline('object-detection', MODEL, { dtype: 'q8' });
        return {
            detect: (file) => detector(file, { threshold: 0.3, percentage: true }),
        };
    } catch (err) {
        log(`Car check unavailable, the detector failed to load: ${err.message}`);
        return null;
    }
}

/**
 * loadCarDetector with a progress line: "Loading the car detector... done",
 * "... not installed" (plus how to install it) or "... failed" (plus why).
 */
export async function loadCarDetectorShowing(progress, options = {}) {
    const step = progress.step('Loading the car detector');
    let failure = null;
    const detector = await loadCarDetector({
        ...options,
        log: (message) => {
            failure = message;
        },
    });
    if (detector) {
        step.done();
    } else if (failure) {
        step.done('failed');
        progress.log(`  ${failure}`);
    } else {
        step.done('not installed');
        progress.log(`  ${VISION_HINT}`);
    }
    return detector;
}
