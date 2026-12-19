// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { formatHelp, helpAsked } from '../lib/help.mjs';

const SPEC = {
    command: 'npm run example --',
    args: '[options]',
    summary: 'Does an example thing.',
    options: [
        { flag: '--season <id>', text: 'One season only.', example: '26S4' },
        { flag: '--dry-run', text: 'List, change nothing.' },
    ],
    examples: ['npm run example -- --season 26S4'],
};

describe('formatHelp', () => {
    const text = formatHelp(SPEC);
    const lines = text.split('\n');

    it('starts with the usage line and the summary', () => {
        expect(lines[0]).toBe('Usage: npm run example -- [options]');
        expect(text).toContain('Does an example thing.');
    });

    it('lines the option descriptions up in one column', () => {
        const season = lines.find((l) => l.includes('--season'));
        const dry = lines.find((l) => l.includes('--dry-run'));
        expect(season.indexOf('One season')).toBe(dry.indexOf('List, change'));
    });

    it('shows an example value when there is one', () => {
        expect(lines.find((l) => l.includes('--season'))).toContain('e.g. 26S4');
        expect(lines.find((l) => l.includes('--dry-run'))).not.toContain('e.g.');
    });

    it('ends with the examples', () => {
        expect(text).toContain('Examples:\n  npm run example -- --season 26S4');
        expect(text.endsWith('\n')).toBe(true);
    });

    it('leaves out sections it has nothing for', () => {
        const bare = formatHelp({ command: 'npm run bare', summary: 'Bare.', options: [] });
        expect(bare).not.toContain('Options:');
        expect(bare).not.toContain('Examples:');
    });
});

describe('helpAsked', () => {
    it('spots --help and -h anywhere', () => {
        expect(helpAsked(['--help'])).toBe(true);
        expect(helpAsked(['--season', '26S4', '-h'])).toBe(true);
    });
    it('spots a bare help, which npm passes on without --', () => {
        expect(helpAsked(['help'])).toBe(true);
    });
    it('is false otherwise', () => {
        expect(helpAsked(['--season', '26S4'])).toBe(false);
        expect(helpAsked([])).toBe(false);
        expect(helpAsked(['barber'])).toBe(false);
    });
});
