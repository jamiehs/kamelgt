// The whole race at 720p, downloaded once, so frames come from a local file:
// one request to YouTube instead of one per frame, and any moment is a
// fraction of a second away. Videos are kept in working-data/videos/
// (git-ignored) for re-runs and experiments; nothing here deletes them.

import { execFileSync, spawn } from 'child_process';
import { existsSync, mkdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { quietProgress } from './progress.mjs';
import { thumbFileName } from './thumbnail.mjs';

export const VIDEO_DIR = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '../../working-data/videos',
);
// 720p is twice the site's 640 width. AV1 is the smallest; any direct file
// (not an HLS playlist) will do otherwise.
export const VIDEO_FORMAT =
    'bv*[height=720][vcodec^=av01][protocol=https]/bv*[height=720][protocol=https]';

/** e.g. ('26S4', 10, 'ROAD_AMERICA') -> '<VIDEO_DIR>/26s4-r10-road-america.mp4' */
export function videoPath(seasonId, roundNumber, trackKey, dir = VIDEO_DIR) {
    return path.join(dir, thumbFileName(seasonId, roundNumber, trackKey).replace(/\.jpg$/, '.mp4'));
}

export function downloadArgs(videoUrl, dest) {
    return [
        '--no-warnings',
        '-f',
        VIDEO_FORMAT,
        '--newline',
        '--progress-template',
        'download:%(progress._percent_str)s',
        '-o',
        dest,
        videoUrl.replace(/[?&]t=\d+/, ''),
    ];
}

/** 'download:  42.3%' -> 42; anything else -> null. */
export function parsePercent(line) {
    const m = line.match(/^download:\s*([\d.]+)%/);
    return m ? Math.floor(Number(m[1])) : null;
}

/**
 * Downloads the race's video track to dest, unless it is already there.
 * yt-dlp keeps a .part file when stopped and resumes it next time.
 * @returns {Promise<string>} dest.
 */
export function downloadRaceVideo(
    videoUrl,
    dest,
    {
        progress = quietProgress,
        signal,
        spawnFn = spawn,
        exists = existsSync,
        makeDir = (dir) => mkdirSync(dir, { recursive: true }),
    } = {},
) {
    if (exists(dest)) return Promise.resolve(dest);
    makeDir(path.dirname(dest));
    return new Promise((resolve, reject) => {
        const bar = progress.bar('  Downloading the race (720p)', 100);
        let shown = 0;
        let stderr = '';
        let pending = '';
        const child = spawnFn('yt-dlp', downloadArgs(videoUrl, dest), { signal });
        child.stdout.on('data', (chunk) => {
            pending += chunk.toString();
            const lines = pending.split('\n');
            pending = lines.pop();
            for (const line of lines) {
                const pct = parsePercent(line.trim());
                while (pct !== null && shown < pct) {
                    shown++;
                    bar.tick();
                }
            }
        });
        child.stderr.on('data', (chunk) => {
            stderr += chunk.toString();
        });
        child.on('error', (err) => {
            bar.done();
            reject(err);
        });
        child.on('close', (code) => {
            bar.done();
            if (code === 0) return resolve(dest);
            const last = stderr
                .split('\n')
                .map((l) => l.trim())
                .filter(Boolean)
                .at(-1);
            reject(new Error(last ?? `yt-dlp exited with ${code}`));
        });
    });
}

/** ffmpeg arguments for one frame; -ss before -i seeks fast in a local file. */
export function frameArgs(video, seconds, dest, width = null) {
    return [
        '-loglevel',
        'error',
        '-y',
        '-ss',
        String(seconds),
        '-i',
        video,
        '-frames:v',
        '1',
        ...(width ? ['-vf', `scale=${width}:-2`] : []),
        '-q:v',
        '2',
        dest,
    ];
}

export function extractFrame(video, seconds, dest, width = null) {
    execFileSync('ffmpeg', frameArgs(video, seconds, dest, width));
    return dest;
}

/** An image as rgb24, width x height. */
export function readRgb(file, width = 160, height = 90) {
    return execFileSync(
        'ffmpeg',
        [
            '-loglevel',
            'error',
            '-i',
            file,
            '-vf',
            `scale=${width}:${height}`,
            '-f',
            'rawvideo',
            '-pix_fmt',
            'rgb24',
            '-',
        ],
        { maxBuffer: 1 << 22 },
    );
}

/** The video's length in seconds, or null. */
export function videoDuration(video) {
    try {
        const out = execFileSync(
            'ffprobe',
            ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video],
            { encoding: 'utf8' },
        );
        const d = Number(out.trim());
        return Number.isFinite(d) && d > 0 ? d : null;
    } catch {
        return null;
    }
}
