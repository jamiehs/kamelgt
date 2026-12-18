// Broadcasts whose YouTube thumbnail someone chose to keep ("d" at the
// thumbnail prompt), so later checks don't flag them again.

import { existsSync, readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

export const KEEP_PATH = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '../data/thumbnail-keep.json',
);

function readEntries(file) {
    return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : [];
}

/** @returns {Set<string>} the YouTube video ids to leave alone. */
export function readKeepList(file = KEEP_PATH) {
    return new Set(readEntries(file).map((e) => e.id));
}

/**
 * @param {string} id YouTube video id.
 * @param {string} broadcast for people reading the file, e.g. '26S4 R10 road-america'.
 */
export function addToKeepList(id, broadcast, file = KEEP_PATH) {
    const entries = readEntries(file).filter((e) => e.id !== id);
    entries.push({ id, broadcast });
    entries.sort((a, b) => a.broadcast.localeCompare(b.broadcast, 'en', { numeric: true }));
    writeFileSync(file, `${JSON.stringify(entries, null, 2)}\n`, 'utf8');
}
