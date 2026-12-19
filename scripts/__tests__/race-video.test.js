// @vitest-environment node
import { describe, it, expect, vi } from 'vitest';
import { EventEmitter } from 'events';
import {
    VIDEO_FORMAT,
    videoPath,
    downloadArgs,
    parsePercent,
    downloadRaceVideo,
    frameArgs,
} from '../lib/race-video.mjs';

/** A stand-in for a spawned process: prints, then exits with `code`. */
function fakeChild({ code = 0, stdout = '', stderr = '' }) {
    const child = new EventEmitter();
    child.stdout = new EventEmitter();
    child.stderr = new EventEmitter();
    setTimeout(() => {
        if (stdout) child.stdout.emit('data', Buffer.from(stdout));
        if (stderr) child.stderr.emit('data', Buffer.from(stderr));
        child.emit('close', code);
    }, 0);
    return child;
}

const noDir = () => {};

describe('videoPath', () => {
    it('names the file after the round', () => {
        expect(videoPath('26S4', 10, 'ROAD_AMERICA', '/v')).toBe('/v/26s4-r10-road-america.mp4');
    });
});

describe('downloadArgs', () => {
    it('asks for 720p video only, without ?t=', () => {
        const args = downloadArgs('https://youtu.be/abcdefghijk?t=487', '/v/x.mp4');
        expect(args).toContain(VIDEO_FORMAT);
        expect(args).toContain('/v/x.mp4');
        expect(args.at(-1)).toBe('https://youtu.be/abcdefghijk');
    });
});

describe('parsePercent', () => {
    it('reads the progress lines', () => {
        expect(parsePercent('download:  42.3%')).toBe(42);
        expect(parsePercent('[info] something')).toBeNull();
    });
});

describe('downloadRaceVideo', () => {
    it('reuses a video that is already there', async () => {
        const spawnFn = vi.fn();
        await expect(
            downloadRaceVideo('u', '/v/x.mp4', { spawnFn, exists: () => true, makeDir: noDir }),
        ).resolves.toBe('/v/x.mp4');
        expect(spawnFn).not.toHaveBeenCalled();
    });

    it('passes the abort signal to yt-dlp', async () => {
        const signal = new AbortController().signal;
        const spawnFn = vi.fn(() => fakeChild({ stdout: 'download: 50.0%\ndownload: 100.0%\n' }));
        await downloadRaceVideo('u', '/v/x.mp4', {
            spawnFn,
            exists: () => false,
            makeDir: noDir,
            signal,
        });
        expect(spawnFn.mock.calls[0][0]).toBe('yt-dlp');
        expect(spawnFn.mock.calls[0][2].signal).toBe(signal);
    });

    it('rejects with the last stderr line on failure', async () => {
        const spawnFn = () =>
            fakeChild({ code: 1, stderr: 'noise\nERROR: HTTP Error 403: Forbidden\n' });
        await expect(
            downloadRaceVideo('u', '/v/x.mp4', { spawnFn, exists: () => false, makeDir: noDir }),
        ).rejects.toThrow('ERROR: HTTP Error 403: Forbidden');
    });
});

describe('frameArgs', () => {
    it('seeks before the input and scales when asked', () => {
        const args = frameArgs('/v/x.mp4', 1250, '/t/f.jpg', 320);
        expect(args.indexOf('-ss')).toBeLessThan(args.indexOf('-i'));
        expect(args).toContain('scale=320:-2');
        expect(args.at(-1)).toBe('/t/f.jpg');
    });

    it('keeps full size by default', () => {
        expect(frameArgs('/v/x.mp4', 1250, '/t/f.jpg').join(' ')).not.toContain('scale');
    });
});
