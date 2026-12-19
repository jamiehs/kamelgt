// @vitest-environment node
import { describe, it, expect, vi } from 'vitest';
import { middleOutSlots, middleOutTimes } from '../lib/frame-picker.mjs';
import { towerShare, gridEnd, spreadPicks, burstTimes, grabFromVideo } from '../lib/pace-lap.mjs';

const scan = (seconds, card) => ({ seconds, card });

/** w x h rgb24, grey, with the timing-tower strip painted red. */
function redStrip(w, h) {
    const buf = Buffer.alloc(w * h * 3, 128);
    for (let y = Math.floor(h * 0.15); y < h * 0.75; y++) {
        for (let x = Math.floor(w * 0.01); x < w * 0.11; x++) {
            const i = (y * w + x) * 3;
            buf[i] = 220;
            buf[i + 1] = 20;
            buf[i + 2] = 30;
        }
    }
    return buf;
}

describe('gridEnd', () => {
    it('is the first scan of a clear pair after the cards', () => {
        const scans = [
            scan(500, false),
            scan(510, true),
            scan(520, false), // a wipe between cards
            scan(530, true),
            scan(540, false),
            scan(550, false),
        ];
        expect(gridEnd(scans)).toBe(540);
    });

    it('gives null when there are no cards', () => {
        expect(gridEnd([scan(500, false), scan(510, false)])).toBeNull();
    });

    it('gives null when the cards never end', () => {
        expect(gridEnd([scan(500, true), scan(510, false)])).toBeNull();
    });
});

describe('towerShare', () => {
    it('is the share of red pixels in the left strip', () => {
        expect(towerShare(redStrip(100, 100), 100, 100)).toBeCloseTo(1);
        expect(towerShare(Buffer.alloc(100 * 100 * 3, 128), 100, 100)).toBe(0);
    });
});

describe('spreadPicks', () => {
    it('takes the best first, at least 20 s apart, in time order', () => {
        const frames = [
            [0, 1],
            [5, 9],
            [10, 8],
            [30, 7],
            [50, 2],
            [70, 6],
        ].map(([seconds, rank]) => ({ seconds, rank }));
        expect(spreadPicks(frames).map((f) => f.seconds)).toEqual([5, 30, 50, 70]);
    });

    it('returns fewer when the lap is short', () => {
        const frames = [0, 5, 10, 15].map((seconds) => ({ seconds, rank: seconds }));
        expect(spreadPicks(frames).map((f) => f.seconds)).toEqual([15]);
    });
});

describe('burstTimes', () => {
    it('gives four frames a second apart for each start', () => {
        expect(burstTimes([100, 200])).toEqual([100, 101, 102, 103, 200, 201, 202, 203]);
    });
});

describe('grabFromVideo', () => {
    // ?t=485; grid cards t+600..t+740 (1085..1225 s), so the scan ends the
    // grid at 1235; the tower shows from 1385, so the pace lap is 1235..1380.
    const URL = 'https://youtu.be/abcdefghijk?t=485';
    const ids = { seasonId: '26S4', roundNumber: 11, trackKey: 'ZOLDER' };
    const RACING = { hue: 90, dominant: 0.2, border: 0.1, brightness: 0.5 };
    const GRID_END = 1235;
    const PEAKS = { 1250: 0.019, 1260: 0.018, 1300: 0.017, 1330: 0.016, 1360: 0.015 };
    const secondsOf = (file) => Number(file.match(/(\d+)\.jpg$/)[1]);
    // One car whose area is the fill wanted (all under the 2 % cap).
    const detector = {
        detect: async (file) => {
            const fill = PEAKS[secondsOf(file)] ?? 0.003;
            return [
                {
                    label: 'car',
                    score: 0.9,
                    box: { xmin: 0.4, ymin: 0.4, xmax: 0.5, ymax: 0.4 + fill * 10 },
                },
            ];
        },
    };
    const io = (over = {}) => ({
        videoPath: () => '/v/26s4-r11-zolder.mp4',
        download: async (url, dest) => dest,
        duration: () => 4500,
        extract: (video, seconds, dest) => dest,
        isCard: (file) => secondsOf(file) >= 1085 && secondsOf(file) <= 1225,
        tower: (file) => (secondsOf(file) >= 1385 ? 0.3 : 0),
        score: () => RACING,
        random: () => 0.5,
        stream: vi.fn(async () => ['streamed']),
        ...over,
    });

    it('puts the 4 best pace-lap frames first, then 4 bursts of 4', async () => {
        const c = await grabFromVideo(URL, '/t', { ...ids, detector, io: io() });
        expect(c).toHaveLength(20);
        expect(c.slice(0, 4).map((x) => x.seconds)).toEqual([1250, 1300, 1330, 1360]);
        const bursts = c.slice(4).map((x) => x.seconds);
        expect(bursts[1] - bursts[0]).toBe(1);
        expect(bursts[3] - bursts[0]).toBe(3);
        expect(c[0].cars.fill).toBeCloseTo(0.019);
        expect(c.map((x) => x.row)).toEqual([
            0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4,
        ]);
    });

    it('without a detector, takes the pace lap every 20 s', async () => {
        const c = await grabFromVideo(URL, '/t', { ...ids, detector: null, io: io() });
        expect(c.slice(0, 4).map((x) => x.seconds)).toEqual([
            GRID_END,
            GRID_END + 20,
            GRID_END + 40,
            GRID_END + 60,
        ]);
    });

    it("skips the P row when the pace lap isn't found", async () => {
        const log = vi.fn();
        const c = await grabFromVideo(URL, '/t', {
            ...ids,
            detector,
            log,
            io: io({ isCard: () => false }),
        });
        expect(c).toHaveLength(16);
        expect(log).toHaveBeenCalledWith(expect.stringContaining('Pace lap not found'));
    });

    it('falls back to streaming when the download fails', async () => {
        const log = vi.fn();
        const stream = vi.fn(async () => ['streamed']);
        const failing = io({
            download: async () => {
                throw new Error('ERROR: HTTP Error 403: Forbidden');
            },
            stream,
        });
        const c = await grabFromVideo(URL, '/t', { ...ids, detector, log, io: failing });
        expect(c).toEqual(['streamed']);
        expect(stream).toHaveBeenCalledWith(URL, '/t', expect.objectContaining({ detector }));
        expect(log).toHaveBeenCalledWith(expect.stringContaining('streaming frames instead'));
    });

    it('treats a pace lap that cannot be read as not found', async () => {
        const broken = io({
            extract: (video, seconds, dest) => {
                if (dest.includes('card-')) throw new Error('ffmpeg: Invalid data');
                return dest;
            },
        });
        const c = await grabFromVideo(URL, '/t', { ...ids, detector, io: broken });
        expect(c).toHaveLength(16);
    });

    it('skips a race frame that cannot be read', async () => {
        let failed = false;
        const broken = io({
            extract: (video, seconds, dest) => {
                if (dest.includes('frame-') && !failed) {
                    failed = true;
                    throw new Error('ffmpeg: Invalid data');
                }
                return dest;
            },
        });
        const c = await grabFromVideo(URL, '/t', { ...ids, detector, io: broken });
        expect(c).toHaveLength(19);
    });

    it('repairs a video whose length is missing, then carries on', async () => {
        let repaired = false;
        const repair = vi.fn(() => {
            repaired = true;
        });
        const c = await grabFromVideo(URL, '/t', {
            ...ids,
            detector,
            io: io({ duration: () => (repaired ? 4500 : null), repair }),
        });
        expect(repair).toHaveBeenCalledWith('/v/26s4-r11-zolder.mp4');
        expect(c).toHaveLength(20);
    });

    it("streams when the video can't be read at all", async () => {
        const log = vi.fn();
        const stream = vi.fn(async () => ['streamed']);
        const c = await grabFromVideo(URL, '/t', {
            ...ids,
            detector,
            log,
            io: io({ duration: () => null, repair: () => {}, stream }),
        });
        expect(c).toEqual(['streamed']);
        expect(log).toHaveBeenCalledWith(expect.stringContaining("can't be read"));
    });

    describe('a burst that lands on a title card', () => {
        const starts = (random = () => 0.5) => middleOutTimes(485, 4500, 4, random);
        const cardAt = (bad) => (file) => {
            const s = secondsOf(file);
            return (s >= 1085 && s <= 1225) || bad.includes(s);
        };
        const firstBurst = (c) => c.find((x) => x.row === 1).seconds;

        it('moves 60 s later first', async () => {
            const [a] = starts();
            const c = await grabFromVideo(URL, '/t', {
                ...ids,
                detector,
                io: io({ isCard: cardAt([a]) }),
            });
            expect(firstBurst(c)).toBe(a + 60);
            expect(c.filter((x) => x.row === 1)).toHaveLength(4);
        });

        it('then 60 s earlier', async () => {
            const [a] = starts();
            const c = await grabFromVideo(URL, '/t', {
                ...ids,
                detector,
                io: io({ isCard: cardAt([a, a + 60]) }),
            });
            expect(firstBurst(c)).toBe(a - 60);
        });

        it("stays inside the burst's own slot", async () => {
            const random = () => 0.999; // the burst starts at the end of its slot
            const [a] = starts(random);
            const [slot] = middleOutSlots(485, 4500, 4);
            expect(a + 60).toBeGreaterThan(slot.high);
            const c = await grabFromVideo(URL, '/t', {
                ...ids,
                detector,
                io: io({ isCard: cardAt([a]), random }),
            });
            expect(firstBurst(c)).toBe(a - 60);
        });

        it('drops the row when every try is a card', async () => {
            const [a] = starts();
            const c = await grabFromVideo(URL, '/t', {
                ...ids,
                detector,
                io: io({ isCard: cardAt([a, a + 60, a - 60, a + 120, a - 120]) }),
            });
            expect(c.some((x) => x.row === 1)).toBe(false);
            expect(c).toHaveLength(16);
        });
    });

    it('offers no frames, and says why, when streaming fails too', async () => {
        const log = vi.fn();
        const failing = io({
            download: async () => {
                throw new Error('ERROR: [youtube] x: Requested format is not available');
            },
            stream: async () => {
                throw new Error('ERROR: [youtube] x: Requested format is not available');
            },
        });
        const c = await grabFromVideo(URL, '/t', { ...ids, detector, log, io: failing });
        expect(c).toEqual([]);
        expect(log).toHaveBeenCalledWith(expect.stringContaining('Streaming failed too'));
    });

    it('stops, without streaming, when the download is cancelled', async () => {
        const controller = new AbortController();
        controller.abort();
        const stream = vi.fn();
        const cancelled = io({
            download: async () => {
                throw new Error('The operation was aborted');
            },
            stream,
        });
        await expect(
            grabFromVideo(URL, '/t', {
                ...ids,
                detector,
                signal: controller.signal,
                io: cancelled,
            }),
        ).rejects.toThrow('aborted');
        expect(stream).not.toHaveBeenCalled();
    });
});
