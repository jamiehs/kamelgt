const QUAL_EXACT = new Set(['q', 'qual', 'qualy', 'quali', 'qualifying']);
const RACE_EXACT = new Set(['r', 'race']);
const VERSIONED_QUAL = /^q\d+[a-z]*$/i;
const VERSIONED_RACE = /^r\d+[a-z]*$/i;
// A version number with a q stuck on the end: Cain's "_2q", jav25's "Brands3q".
const SUFFIXED_QUAL = /\dq$/i;

function classifyToken(token) {
    const t = token.toLowerCase();
    if (QUAL_EXACT.has(t) || VERSIONED_QUAL.test(t) || SUFFIXED_QUAL.test(t)) return 'qual';
    if (RACE_EXACT.has(t) || VERSIONED_RACE.test(t)) return 'race';
    return null;
}

function tokenize(filename) {
    return filename
        .replace(/\.sto$/i, '')
        .replace(/([a-z])([A-Z])/g, '$1 $2') // camelCase: donington→Donington
        .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2') // acronym boundary: DWCBarber→DWC Barber
        .split(/[_\-. ]+/)
        .filter(Boolean);
}

// Returns { type: 'qual'|'race', tokenIndex: number, ambiguous: boolean }
// Scans from last token backwards to use the last Q/R token in the name.
function detectType(filename) {
    const tokens = tokenize(filename);
    for (let i = tokens.length - 1; i >= 0; i--) {
        const classification = classifyToken(tokens[i]);
        if (classification) {
            return { type: classification, tokenIndex: i, ambiguous: false };
        }
    }
    return { type: 'race', tokenIndex: -1, ambiguous: true };
}

// Returns a lowercase stem with the Q/R token removed, used for sibling matching.
function getStem(filename) {
    const tokens = tokenize(filename);
    const { tokenIndex } = detectType(filename);
    if (tokenIndex === -1) return tokens.join('_').toLowerCase();
    const marker = tokens[tokenIndex].toLowerCase();
    // "1q" / "Brands3q": the race of the pair is "1" / "Brands3", so only
    // the q goes. Other markers ("Q", "q1", "R82") go entirely.
    const isSuffixed =
        SUFFIXED_QUAL.test(marker) && !QUAL_EXACT.has(marker) && !VERSIONED_QUAL.test(marker);
    const stemTokens = [
        ...tokens.slice(0, tokenIndex),
        ...(isSuffixed ? [marker.slice(0, -1)] : []),
        ...tokens.slice(tokenIndex + 1),
    ];
    return stemTokens.join('_').toLowerCase();
}

// The season a setup is for, from "26S4"-style tokens. When a name holds
// several, the most recent wins: a reused setup keeps its original season
// and adds the new one, usually after it ("JdelOlmoVir22S4E-25S4" = built
// 22S4, reused 25S4) but sometimes before the base setup's name
// ("JdelOlmoAudiMonzaNC26S1_baselineMonza5_22S1").
function extractSeason(filename) {
    const matches = [...filename.matchAll(/(\d{2})[Ss]([1-4])/g)];
    if (matches.length === 0) return null;
    const keys = matches.map((m) => (2000 + parseInt(m[1])) * 10 + parseInt(m[2]));
    const newest = Math.max(...keys);
    return { year: Math.floor(newest / 10), season: newest % 10 };
}

// The iRacing season a date falls in, as year * 10 + season (26S4 -> 20264).
// Seasons start in mid-December (next year's S1), and around 10 March,
// 9 June and 8 September. Approximate by a few days, which is fine for
// ranking setups.
function seasonFromDate(timestamp) {
    if (!timestamp) return null;
    const d = new Date(timestamp);
    if (Number.isNaN(d.getTime())) return null;
    const year = d.getUTCFullYear();
    const md = (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); // e.g. 1211 = 11 Dec
    if (md >= 1210) return (year + 1) * 10 + 1;
    if (md >= 908) return year * 10 + 4;
    if (md >= 609) return year * 10 + 3;
    if (md >= 310) return year * 10 + 2;
    return year * 10 + 1;
}

// Returns the alphabetic author prefix from a filename, e.g. "Lgo" from "Lgo26S2_..."
// Handles both prefix-first ("Lgo26S2_...") and season-first ("26s2_Lgo_...") conventions.
function extractAuthor(filename) {
    const tokens = tokenize(filename);
    // First pass: look for letters embedded directly before a season pattern (e.g. "Lgo26S2")
    for (const t of tokens) {
        const embedded = t.match(/^([A-Za-z]{2,5})\d{2}[sS]\d/);
        if (embedded) return embedded[1].toLowerCase();
    }
    // Second pass: first short (2-4 char) purely-alphabetic token — likely initials
    for (const t of tokens) {
        if (/^[A-Za-z]{2,4}$/.test(t)) return t.toLowerCase();
    }
    return null;
}

// Returns a loose pairing key: "<author>|<year><season>" — used as a fallback
// when exact stem matching fails. Prefers explicit authorId (from sidecar metadata)
// over the heuristic extractAuthor, which infers from the filename. The season
// comes from the filename, or else from the Discord upload date (some
// uploaders never put a season in their filenames).
function looseKey(filename, authorId, timestamp = null) {
    const author = authorId ?? extractAuthor(filename);
    const season = extractSeason(filename);
    const seasonKey = season ? season.year * 10 + season.season : seasonFromDate(timestamp);
    if (!author || !seasonKey) return null;
    return `${author}|${Math.floor(seasonKey / 10)}s${seasonKey % 10}`;
}

function seasonSortKey(filename) {
    const s = extractSeason(filename);
    return s ? s.year * 10 + s.season : Infinity;
}

// files: array of { filename, ...rest }
// Returns: array of { qual: string|null, race: string|null, ambiguous: boolean }
// Q always listed before its R sibling.
function pairSetups(files) {
    const parsed = files.map((f) => ({
        ...f,
        ...detectType(f.filename),
        stem: getStem(f.filename),
        _looseKey: looseKey(f.filename, f.authorId ?? null, f.timestamp ?? null),
    }));

    const quals = parsed.filter((f) => f.type === 'qual');
    const races = parsed.filter((f) => f.type === 'race');
    const usedQuals = new Set();
    const pairs = [];

    for (const race of races) {
        const match = quals.find((q) => q.stem === race.stem && !usedQuals.has(q.filename));
        if (match) {
            pairs.push({
                qual: match.filename,
                race: race.filename,
                ambiguous: race.ambiguous || match.ambiguous,
            });
            usedQuals.add(match.filename);
        } else {
            pairs.push({ qual: null, race: race.filename, ambiguous: race.ambiguous });
        }
    }

    // Second pass: loose match by (author prefix + season) for unpaired quals/races
    const unparedQuals = quals.filter((q) => !usedQuals.has(q.filename));
    const soloRaceFiles = new Set(pairs.filter((p) => p.race && !p.qual).map((p) => p.race));
    const unpairedRaces = races.filter((r) => soloRaceFiles.has(r.filename));

    for (const qual of unparedQuals) {
        const qKey = qual._looseKey;
        if (qKey) {
            const match = unpairedRaces.find((r) => r._looseKey === qKey);
            if (match) {
                // Replace the race's solo entry with a paired entry
                const idx = pairs.findIndex((p) => p.race === match.filename && !p.qual);
                pairs[idx] = {
                    qual: qual.filename,
                    race: match.filename,
                    ambiguous: match.ambiguous || qual.ambiguous,
                };
                usedQuals.add(qual.filename);
                unpairedRaces.splice(unpairedRaces.indexOf(match), 1);
                continue;
            }
        }
        pairs.push({ qual: qual.filename, race: null, ambiguous: qual.ambiguous });
    }

    return pairs;
}

export {
    classifyToken,
    detectType,
    getStem,
    pairSetups,
    extractSeason,
    seasonSortKey,
    tokenize,
    extractAuthor,
    looseKey,
    seasonFromDate,
};
