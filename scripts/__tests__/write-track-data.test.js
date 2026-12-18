// @vitest-environment node
import { describe, it, expect } from 'vitest';
import {
    findCarArrayBounds,
    formatEntry,
    insertEntries,
    removeEntry,
    appendNewExport,
    addSetupsToExport,
    isReferenced,
} from '../lib/write-track-data.mjs';

const SAMPLE = `const QUAL = "Qualifying setup";

export const SUMMIT_POINT = {
    title: "Summit Point",
    setups: {
        "audi90gto": [
            {
                file: "summit-point/existing_R.sto",
            },
        ],
        "nissangtpzxt": [],
    }
}
export const OTHER_TRACK = {
    title: "Other",
    setups: {
        "audi90gto": [
            {
                file: "other/other_R.sto",
            },
        ],
        "nissangtpzxt": [],
    }
}
`;

describe('findCarArrayBounds', () => {
    it('finds bounds of audi90gto array', () => {
        const bounds = findCarArrayBounds(SAMPLE, 'SUMMIT_POINT', 'audi90gto');
        expect(bounds).not.toBeNull();
        expect(SAMPLE[bounds.start]).toBe('[');
        expect(SAMPLE[bounds.end]).toBe(']');
    });
    it('does not cross into the next export', () => {
        const bounds = findCarArrayBounds(SAMPLE, 'SUMMIT_POINT', 'audi90gto');
        expect(bounds.start).toBeLessThan(SAMPLE.indexOf('export const OTHER_TRACK'));
    });
    it('finds bounds of empty nissangtpzxt array', () => {
        const bounds = findCarArrayBounds(SAMPLE, 'SUMMIT_POINT', 'nissangtpzxt');
        expect(bounds).not.toBeNull();
        expect(SAMPLE[bounds.start]).toBe('[');
        expect(SAMPLE[bounds.end]).toBe(']');
    });
    it('returns null for unknown export', () => {
        expect(findCarArrayBounds(SAMPLE, 'NONEXISTENT', 'audi90gto')).toBeNull();
    });
    it('returns null for unknown car key', () => {
        expect(findCarArrayBounds(SAMPLE, 'SUMMIT_POINT', 'unknowncar')).toBeNull();
    });
});

describe('formatEntry', () => {
    it('formats a race entry without comment', () => {
        const entry = formatEntry('summit-point', 'new_R.sto', false);
        expect(entry).toContain("file: 'summit-point/new_R.sto'");
        expect(entry).not.toContain('comment');
    });
    it('formats a qualifying entry with QUAL comment', () => {
        const entry = formatEntry('summit-point', 'new_Q.sto', true);
        expect(entry).toContain("file: 'summit-point/new_Q.sto'");
        expect(entry).toContain('comment: QUAL,\n'); // trailing comma, like hand-written entries
    });
});

describe('insertEntries', () => {
    it('inserts a new entry into an existing car array', () => {
        const result = insertEntries(SAMPLE, 'SUMMIT_POINT', 'audi90gto', [
            formatEntry('summit-point', 'new_R.sto', false),
        ]);
        expect(result).toContain('new_R.sto');
        expect(result).toContain('existing_R.sto');
    });
    it('prepends new entry before existing entries', () => {
        const result = insertEntries(SAMPLE, 'SUMMIT_POINT', 'audi90gto', [
            formatEntry('summit-point', 'new_R.sto', false),
        ]);
        expect(result.indexOf('new_R.sto')).toBeLessThan(result.indexOf('existing_R.sto'));
    });
    it('inserts qual before race when given as ordered pair', () => {
        const result = insertEntries(SAMPLE, 'SUMMIT_POINT', 'audi90gto', [
            formatEntry('summit-point', 'new_Q.sto', true),
            formatEntry('summit-point', 'new_R.sto', false),
        ]);
        expect(result.indexOf('new_Q.sto')).toBeLessThan(result.indexOf('new_R.sto'));
    });
    it('inserts into empty nissangtpzxt array', () => {
        const result = insertEntries(SAMPLE, 'SUMMIT_POINT', 'nissangtpzxt', [
            formatEntry('summit-point', 'nissan_R.sto', false),
        ]);
        expect(result).toContain('nissan_R.sto');
    });
    it('formats entries inserted into an empty one-line array', () => {
        const content = `export const VIR = {\n    setups: {\n        audi90gto: [],\n        nissangtpzxt: [],\n    },\n};\n`;
        const result = insertEntries(content, 'VIR', 'audi90gto', [
            formatEntry('vir', 'new_R.sto', false),
        ]);
        expect(result).toBe(
            `export const VIR = {\n    setups: {\n        audi90gto: [\n` +
                formatEntry('vir', 'new_R.sto', false) +
                `        ],\n        nissangtpzxt: [],\n    },\n};\n`,
        );
    });
    it('does not modify the other export', () => {
        const result = insertEntries(SAMPLE, 'SUMMIT_POINT', 'audi90gto', [
            formatEntry('summit-point', 'new_R.sto', false),
        ]);
        expect(result).toContain('other/other_R.sto');
    });
    it('throws for unknown export', () => {
        expect(() => insertEntries(SAMPLE, 'NONEXISTENT', 'audi90gto', [])).toThrow();
    });
});

describe('removeEntry', () => {
    it('removes an entry by its full file path', () => {
        const result = removeEntry(SAMPLE, 'summit-point/existing_R.sto');
        expect(result).not.toContain('existing_R.sto');
    });
    it('preserves other entries when removing one', () => {
        const result = removeEntry(SAMPLE, 'summit-point/existing_R.sto');
        expect(result).toContain('other/other_R.sto');
    });
    it('returns content unchanged when file path not found', () => {
        const result = removeEntry(SAMPLE, 'summit-point/nonexistent.sto');
        expect(result).toBe(SAMPLE);
    });
});

// Two exports sharing a file, as ROAD_AMERICA and ROAD_AMERICA_500 do, plus
// a same-named path under the other car.
const SHARED = `export const ROAD_AMERICA = {
    title: 'Road America',
    setups: {
        audi90gto: [
            {
                file: 'road-america/shared_R.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'road-america/nissan_only.sto',
            },
        ],
    },
};

export const ROAD_AMERICA_500 = {
    title: 'Road America 500',
    setups: {
        audi90gto: [
            {
                file: 'road-america/shared_R.sto',
            },
        ],
        nissangtpzxt: [],
    },
};
`;

describe('removeEntry scoped to an export and car', () => {
    it('removes the entry from the named export only', () => {
        const result = removeEntry(SHARED, 'road-america/shared_R.sto', {
            exportName: 'ROAD_AMERICA_500',
            car: 'audi90gto',
        });
        const ra = result.slice(0, result.indexOf('ROAD_AMERICA_500'));
        const ra500 = result.slice(result.indexOf('ROAD_AMERICA_500'));
        expect(ra).toContain('road-america/shared_R.sto');
        expect(ra500).not.toContain('road-america/shared_R.sto');
    });

    it('leaves content unchanged when the path is not in that car array', () => {
        const result = removeEntry(SHARED, 'road-america/nissan_only.sto', {
            exportName: 'ROAD_AMERICA',
            car: 'audi90gto',
        });
        expect(result).toBe(SHARED);
    });
});

describe('isReferenced', () => {
    it('finds a path still used by another export', () => {
        const afterPrune = removeEntry(SHARED, 'road-america/shared_R.sto', {
            exportName: 'ROAD_AMERICA',
            car: 'audi90gto',
        });
        expect(isReferenced(afterPrune, 'audi90gto', 'road-america/shared_R.sto')).toBe(true);
    });

    it('is false once no export uses the path', () => {
        let c = removeEntry(SHARED, 'road-america/shared_R.sto', {
            exportName: 'ROAD_AMERICA',
            car: 'audi90gto',
        });
        c = removeEntry(c, 'road-america/shared_R.sto', {
            exportName: 'ROAD_AMERICA_500',
            car: 'audi90gto',
        });
        expect(isReferenced(c, 'audi90gto', 'road-america/shared_R.sto')).toBe(false);
    });

    it("ignores the other car's array", () => {
        expect(isReferenced(SHARED, 'audi90gto', 'road-america/nissan_only.sto')).toBe(false);
        expect(isReferenced(SHARED, 'nissangtpzxt', 'road-america/nissan_only.sto')).toBe(true);
    });
});

describe('appendNewExport', () => {
    it('appends a new export block', () => {
        const entries = {
            audi90gto: [
                { filename: 'new_Q.sto', isQual: true },
                { filename: 'new_R.sto', isQual: false },
            ],
            nissangtpzxt: [],
        };
        const result = appendNewExport(
            SAMPLE,
            'LIME_ROCK_CLASSIC',
            'Lime Rock Park - Classic',
            'lime-rock-classic',
            entries,
        );
        expect(result).toContain('export const LIME_ROCK_CLASSIC = {');
        expect(result).toContain('title: "Lime Rock Park - Classic"');
        expect(result).toContain('lime-rock-classic/new_Q.sto');
        expect(result).toContain('comment: QUAL');
        expect(result).toContain('lime-rock-classic/new_R.sto');
    });
    it('preserves original content', () => {
        const result = appendNewExport(SAMPLE, 'NEW_TRACK', 'New Track', 'new-track', {
            audi90gto: [],
            nissangtpzxt: [],
        });
        expect(result).toContain('existing_R.sto');
    });
});

describe('addSetupsToExport', () => {
    const entries = { audi90gto: [{ filename: 'x.sto', isQual: false }] };

    it('does not produce a double comma when the last property already has a trailing comma', () => {
        // Real shape from track-data.js: an export whose last existing
        // property (e.g. alternateTitle) was authored with a trailing comma.
        // addSetupsToExport must not blindly prepend another one — doing so
        // produced an empty ",\n," line, a syntax error (confirmed live on
        // SNETTERTON_200 and ZOLDER, both authored this way).
        const content = `export const SNETTERTON_200 = {
    title: 'Snetterton 200',
    alternateTitle: 'Snetterton Circuit - 200',
};
`;
        const result = addSetupsToExport(content, 'SNETTERTON_200', 'snetterton', entries);
        expect(result).not.toMatch(/,\s*,/);
        expect(result).toContain("file: 'snetterton/x.sto'");
    });

    it('still separates with a comma when the last property has none', () => {
        const content = `export const FOO = {
    title: 'Foo'
};
`;
        const result = addSetupsToExport(content, 'FOO', 'foo', entries);
        expect(result).not.toMatch(/,\s*,/);
        expect(result).toMatch(/title: 'Foo'\s*,\s*setups:/);
    });

    it('does not add a leading comma when the export has no other properties', () => {
        const content = `export const FOO = {
};
`;
        const result = addSetupsToExport(content, 'FOO', 'foo', entries);
        expect(result).not.toMatch(/{\s*,/);
    });

    it('produces syntactically valid output', () => {
        const content = `export const SNETTERTON_200 = {
    title: 'Snetterton 200',
    alternateTitle: 'Snetterton Circuit - 200',
};
`;
        const result = addSetupsToExport(content, 'SNETTERTON_200', 'snetterton', entries);
        expect(() => new Function(result.replace(/^export /gm, ''))).not.toThrow();
    });
});
