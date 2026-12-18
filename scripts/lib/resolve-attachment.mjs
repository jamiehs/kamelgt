import { pickBySchedule } from './schedule.mjs';
import { isTrackCandidateToken } from './track-match-tokens.mjs';

// Works out which track a Discord setup attachment is for.
//
// Returns { resolved, candidates, how }: `resolved` is a { exportName,
// folderName } entry or null; `candidates` are the tracks it might be when
// unresolved; `how` says which stage decided ('filename' | 'message' |
// 'schedule' | null).
//
// Filenames are typed by tired racers, so:
// - Neighbouring tokens are also tried joined ("Road_Atlanta" ->
//   "roadatlanta", "atlanta-roval" -> "atlantaroval"), but only as exact
//   track names, aliases or folders.
// - A filename can name two tracks: a setup built for one track and
//   retitled for the next by appending the new name
//   ("..._WG_Classic_Boot_Q41_Turned_BW_Daytona_Q.sto"). The first name is
//   often the old track, so two named tracks make the file ambiguous rather
//   than taking either. The message text, then the schedule (this week or
//   next), can settle it.
function resolveAttachment(attachment, trackIndex, schedule) {
    const tokens = attachment.filename
        .replace(/\.[^.]+$/, '')
        .split(/[_\-. ]+/)
        .filter(Boolean)
        .map((t) => t.replace(/\d+[cfCF]$/, '')) // strip temp suffix, e.g. MIA46c -> MIA
        .map((t) => t.replace(/(\d)[qQ]$/, '$1')); // and a qual q: RoadAtlanta23S3D2Q -> ...D2

    // folderName -> entry, for tokens that exactly name one track (see
    // trackIndex.resolveStrong). Fuzzy-only hits are kept separately: junk
    // tokens can fuzzy-match a track ("Full" ~ Red Bull Ring), so they never
    // make a filename look like it names two tracks.
    const named = new Map();
    let fuzzyPick = null;
    let fuzzyCandidates = [];
    const consumed = new Set();

    for (let i = 0; i < tokens.length - 1; i++) {
        if (/^\d*$/.test(tokens[i]) || /^\d*$/.test(tokens[i + 1])) continue;
        const hits = trackIndex.resolveExact(tokens[i] + tokens[i + 1]);
        if (hits.length === 1) {
            named.set(hits[0].folderName, hits[0]);
            consumed.add(i).add(i + 1);
        }
    }

    tokens.forEach((token, i) => {
        if (consumed.has(i)) return;
        // Two-letter tokens only count as an exact alias, e.g. "WG" for Watkins Glen.
        if (token.length === 2) {
            const exact = trackIndex.resolveExact(token);
            if (exact.length === 1) named.set(exact[0].folderName, exact[0]);
            return;
        }
        if (!isTrackCandidateToken(token)) return;
        const strong = trackIndex.resolveStrong(token);
        if (strong.length === 1) {
            named.set(strong[0].folderName, strong[0]);
            return;
        }
        const hits = trackIndex.resolveAll(token);
        if (hits.length === 1) fuzzyPick ??= hits[0];
        else if (hits.length > 1 && fuzzyCandidates.length === 0) fuzzyCandidates = hits;
    });

    if (named.size === 1) {
        return { resolved: [...named.values()][0], candidates: [], how: 'filename' };
    }
    // Nothing named exactly: as before, the first token with a single fuzzy match wins.
    if (named.size === 0 && fuzzyPick) {
        return { resolved: fuzzyPick, candidates: [], how: 'filename' };
    }

    let candidates = named.size > 1 ? [...named.values()] : fuzzyCandidates;
    const withFolders = () =>
        schedule.map((e) => ({
            ...e,
            folderName: e.folderName ?? trackIndex.folderFor(e.exportName),
        }));

    if (attachment.messageContent) {
        const hits = trackIndex.resolveAll(attachment.messageContent);
        if (named.size > 1) {
            // The message only decides if it mentions exactly one of the
            // tracks the filename named ("Donington set with spa gears"
            // mentions both, so it can't).
            const mentioned = mentionedFolders(attachment.messageContent, trackIndex);
            const picks = candidates.filter((c) => mentioned.has(c.folderName));
            if (picks.length === 1) return { resolved: picks[0], candidates: [], how: 'message' };
        } else if (candidates.length > 0) {
            // The filename narrowed it to a few tracks (often layouts of one
            // venue): the message may choose among them, but can't bring in
            // another track. Cain's 2026S2_Silverstone_historic_1 says it was
            // "barely adjusted off my spa sets".
            const mentioned = mentionedFolders(attachment.messageContent, trackIndex);
            const picks = candidates.filter(
                (c) =>
                    mentioned.has(c.folderName) || hits.some((h) => h.folderName === c.folderName),
            );
            if (picks.length === 1) return { resolved: picks[0], candidates: [], how: 'message' };
            // ...unless that track was raced this week or next: jack_jds's
            // Silverstone_-_R_-_JDS, posted in Brands Hatch week, is an
            // "edited brandshatch set".
            if (hits.length === 1) {
                const pick = pickBySchedule(hits, attachment.timestamp, withFolders());
                if (pick) return { resolved: pick, candidates: [], how: 'message' };
            }
        } else if (hits.length === 1) {
            return { resolved: hits[0], candidates: [], how: 'message' };
        } else if (hits.length > 1) {
            candidates = hits;
        }
    }

    if (candidates.length > 0) {
        const pick = pickBySchedule(candidates, attachment.timestamp, withFolders());
        if (pick) return { resolved: pick, candidates: [], how: 'schedule' };
    }

    return { resolved: null, candidates, how: null };
}

// Folders of the tracks a message names exactly, word by word (and pairs of
// neighbouring words, for "Road Atlanta"-style names).
function mentionedFolders(message, trackIndex) {
    const words = message.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    const folders = new Set();
    words.forEach((word, i) => {
        if (i + 1 < words.length) {
            const pair = trackIndex.resolveExact(word + words[i + 1]);
            if (pair.length === 1) folders.add(pair[0].folderName);
        }
        if (!isTrackCandidateToken(word)) return;
        const hits = trackIndex.resolveStrong(word);
        if (hits.length === 1) folders.add(hits[0].folderName);
    });
    return folders;
}

export { resolveAttachment };
