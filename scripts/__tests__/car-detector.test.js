// @vitest-environment node
import { describe, it, expect, vi, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import path from 'path';
import { loadCarDetector } from '../lib/car-detector.mjs';

const dirs = [];
function tempVisionDir() {
    const dir = mkdtempSync(path.join(tmpdir(), 'kamelgt-vision-'));
    dirs.push(dir);
    return dir;
}
afterEach(() => {
    for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('loadCarDetector', () => {
    it('returns null when the vision package is not installed', async () => {
        const log = vi.fn();
        expect(await loadCarDetector({ visionDir: tempVisionDir(), log })).toBeNull();
        expect(log).not.toHaveBeenCalled();
    });

    it('returns null and logs once when loading throws', async () => {
        const visionDir = tempVisionDir();
        mkdirSync(path.join(visionDir, 'node_modules/@huggingface/transformers'), {
            recursive: true,
        });
        writeFileSync(path.join(visionDir, 'index.mjs'), "throw new Error('broken install');\n");
        const log = vi.fn();
        expect(await loadCarDetector({ visionDir, log })).toBeNull();
        expect(log).toHaveBeenCalledTimes(1);
        expect(log.mock.calls[0][0]).toContain('broken install');
    });
});
