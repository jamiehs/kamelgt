// @vitest-environment node
import { describe, it, expect, afterEach } from 'vitest';
import { mkdtempSync, readFileSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import path from 'path';
import { readKeepList, addToKeepList } from '../lib/thumbnail-keep.mjs';

const dirs = [];
function tempFile() {
    const dir = mkdtempSync(path.join(tmpdir(), 'kamelgt-keep-'));
    dirs.push(dir);
    return path.join(dir, 'thumbnail-keep.json');
}
afterEach(() => {
    for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('thumbnail keep list', () => {
    it('treats a missing file as an empty list', () => {
        expect(readKeepList(tempFile()).size).toBe(0);
    });

    it('adds an id and reads it back', () => {
        const file = tempFile();
        addToKeepList('abcdefghijk', '26S4 R10 road-america', file);
        expect(readKeepList(file).has('abcdefghijk')).toBe(true);
    });

    it('keeps one entry when the same id is added twice', () => {
        const file = tempFile();
        addToKeepList('abcdefghijk', '26S4 R10 road-america', file);
        addToKeepList('abcdefghijk', '26S4 R10 road-america', file);
        expect(JSON.parse(readFileSync(file, 'utf8'))).toHaveLength(1);
    });

    it('keeps entries sorted by broadcast, with a trailing newline', () => {
        const file = tempFile();
        addToKeepList('bbbbbbbbbbb', '26S4 R2 zolder', file);
        addToKeepList('aaaaaaaaaaa', '19S2 R2 phillip-island', file);
        const text = readFileSync(file, 'utf8');
        expect(JSON.parse(text).map((e) => e.broadcast)).toEqual([
            '19S2 R2 phillip-island',
            '26S4 R2 zolder',
        ]);
        expect(text.endsWith('}\n]\n')).toBe(true);
    });
});
