import Fuse from 'fuse.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import { buildFolderMap } from './track-map.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '../..');
const TRACK_DATA_PATH = path.join(PROJECT_ROOT, 'src/data/track-data.js');

// Lowercase, accent-free, letters and digits only: "Road Atlanta" -> "roadatlanta".
function compact(str) {
    return normalize(str).replace(/[^a-z0-9]/g, '');
}

function normalize(str) {
    return (str || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
}

function buildSearchText(exportName, title, alternateTitle, aliases) {
    const nameTokens = normalize(exportName).replace(/_/g, ' ');
    const aliasPart = aliases?.map(normalize).join(' ');
    return [nameTokens, normalize(title), normalize(alternateTitle), aliasPart]
        .filter(Boolean)
        .join(' ');
}

// Parse "setups: SOME_EXPORT.setups" from a chunk of source text.
function parseSharedBase(chunk) {
    const m = chunk.match(/setups:\s+(\w+)\.setups/);
    return m ? m[1] : null;
}

async function buildTrackIndex() {
    const trackData = await import(TRACK_DATA_PATH);
    const fileContent = readFileSync(TRACK_DATA_PATH, 'utf8');
    const { exportToFolder, sharedExports } = buildFolderMap(fileContent);

    // Build a map from shared export → base export name by scanning the source.
    const sharedBaseMap = new Map();
    const exportPattern = /export const (\w+) = \{/g;
    let m;
    while ((m = exportPattern.exec(fileContent)) !== null) {
        const exportName = m[1];
        if (!sharedExports.has(exportName)) continue;
        const blockStart = m.index + m[0].length;
        const nextIdx = fileContent.indexOf('export const ', blockStart);
        const chunk = fileContent.slice(blockStart, nextIdx === -1 ? fileContent.length : nextIdx);
        const base = parseSharedBase(chunk);
        if (base) sharedBaseMap.set(exportName, base);
    }

    const entries = [];
    for (const [exportName, value] of Object.entries(trackData)) {
        if (typeof value !== 'object' || !value?.title) continue;
        let folderName = exportToFolder.get(exportName);
        if (!folderName && sharedExports.has(exportName)) {
            // Inherit folder from the base export this one shares setups with.
            const base = sharedBaseMap.get(exportName);
            folderName = base ? exportToFolder.get(base) : undefined;
        }
        folderName ??= exportName.toLowerCase().replace(/_/g, '-');
        entries.push({
            exportName,
            folderName,
            searchText: buildSearchText(
                exportName,
                value.title,
                value.alternateTitle,
                value.aliases,
            ),
            compactNames: [
                folderName,
                value.title,
                value.alternateTitle,
                ...(value.aliases ?? []),
                ...(value.abbreviations ?? []),
            ]
                .filter(Boolean)
                .map(compact),
        });
    }

    const fuse = new Fuse(entries, {
        keys: ['searchText'],
        threshold: 0.35,
        includeScore: true,
        minMatchCharLength: 3,
        ignoreLocation: true,
    });

    const folderNames = [...new Set(entries.map((e) => e.folderName))].sort();

    return {
        folderNames,
        // Exact passes only (compact name, folder substring, whole word).
        // Returns [entry] when they settle on one track, otherwise []. A hit
        // here means the text really names the track, not just resembles it.
        resolveStrong(text) {
            const t = text?.trim();
            if (!t || t.length < 2) return [];

            const queryNorm = compact(t);

            // Exact compact-name match: the query equals a title, alias or
            // folder with spaces and punctuation removed ("RAtlanta",
            // "atlanta-roval" joined). Most precise signal, so it goes first.
            const compactFolders = [
                ...new Set(
                    entries
                        .filter((e) => e.compactNames.includes(queryNorm))
                        .map((e) => e.folderName),
                ),
            ];
            if (compactFolders.length === 1) {
                return [
                    entries.find(
                        (e) =>
                            e.folderName === compactFolders[0] &&
                            e.compactNames.includes(queryNorm),
                    ),
                ];
            }
            const subMatch = entries
                .filter((e) => {
                    const fNorm = normalize(e.folderName).replace(/[^a-z0-9]/g, '');
                    return fNorm.length >= 3 && queryNorm.includes(fNorm);
                })
                .sort((a, b) => b.folderName.length - a.folderName.length)[0];
            if (subMatch) return [subMatch];

            // Exact-word match: if query appears as a standalone word in exactly one folder's searchText,
            // return it without falling through to Fuse (handles short abbreviations like "MIA").
            const wordMatches = entries.filter((e) =>
                normalize(e.searchText)
                    .replace(/[^a-z0-9]/g, ' ')
                    .split(/\s+/)
                    .includes(queryNorm),
            );
            const wordFolders = [...new Set(wordMatches.map((e) => e.folderName))];
            if (wordFolders.length === 1) {
                return [wordMatches.find((e) => e.folderName === wordFolders[0])];
            }

            return [];
        },
        // Returns all { exportName, folderName } candidates, deduped by folderName.
        // Exact-substring pass still returns [singleMatch] (unambiguous by definition).
        resolveAll(text) {
            const t = text?.trim();
            if (!t || t.length < 2) return [];

            const strong = this.resolveStrong(t);
            if (strong.length) return strong;

            const results = fuse.search(t);
            // Dedupe by folderName, keeping the entry with the lowest (best) score.
            const byFolder = new Map();
            for (const r of results) {
                const prev = byFolder.get(r.item.folderName);
                if (!prev || r.score < prev.score) {
                    byFolder.set(r.item.folderName, { item: r.item, score: r.score });
                }
            }
            return [...byFolder.values()].map((v) => v.item);
        },
        // Only the exact compact-name match: no substring, word or fuzzy passes.
        // Used for joined filename tokens, where fuzzy hits would be noise.
        resolveExact(text) {
            const queryNorm = compact(text ?? '');
            // Two letters is enough here: only deliberate aliases ("WG") are that short.
            if (queryNorm.length < 2) return [];
            const hits = entries.filter((e) => e.compactNames.includes(queryNorm));
            const folders = [...new Set(hits.map((e) => e.folderName))];
            return folders.map((f) => hits.find((e) => e.folderName === f));
        },
        // The setups folder an export uses (shared-setups exports report their base's folder).
        folderFor(exportName) {
            return entries.find((e) => e.exportName === exportName)?.folderName ?? null;
        },
        // Returns { exportName, folderName } or null.
        resolve(text) {
            return this.resolveAll(text)[0] ?? null;
        },
    };
}

export { buildTrackIndex };
