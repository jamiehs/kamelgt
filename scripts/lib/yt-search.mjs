import { execFileSync } from 'child_process';

// execFn is injectable for testing; defaults to execFileSync.
function checkYtDlpAvailable(execFn = execFileSync) {
    try {
        execFn('yt-dlp', ['--version'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
        return true;
    } catch {
        return false;
    }
}

// Parses tab-separated `id\ttitle\tuploaderId\tduration\tliveStatus` lines
// (as printed by yt-dlp's --print) into result objects. Blank lines are
// skipped; a non-numeric duration and a live status of "NA" become null.
function parseSearchOutput(output) {
    return output
        .split('\n')
        .filter((line) => line.trim() !== '')
        .map((line) => {
            const [id, title, uploaderId, durationStr, liveStatus] = line.split('\t');
            const duration = Number(durationStr);
            return {
                id,
                title,
                uploaderId,
                duration: Number.isFinite(duration) ? duration : null,
                liveStatus: liveStatus && liveStatus !== 'NA' ? liveStatus : null,
            };
        });
}

// Runs a yt-dlp search for `query`, returning up to `count` flat results.
// execFn is injectable for testing; defaults to execFileSync.
function searchYouTube(query, count, execFn = execFileSync) {
    const args = [
        `ytsearch${count}:${query}`,
        '--flat-playlist',
        '--print',
        '%(id)s\t%(title)s\t%(uploader_id)s\t%(duration)s\t%(live_status)s',
    ];
    const output = execFn('yt-dlp', args, { encoding: 'utf8' });
    return parseSearchOutput(output);
}

// Whether a search result's broadcast has happened: a stream that is only
// scheduled (YouTube shows a grey placeholder for it) or still live has no
// recording to link or grab frames from yet.
function hasAired(result) {
    return result.liveStatus !== 'is_upcoming' && result.liveStatus !== 'is_live';
}

export { checkYtDlpAvailable, searchYouTube, parseSearchOutput, hasAired };
