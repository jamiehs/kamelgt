// --help for the npm scripts: each script describes its flags once, and this
// prints them the same way everywhere.
//
// npm swallows --help itself, so it goes after the --:
//   npm run fix-thumbnails -- --help

/** True when the arguments ask for help (--help or -h). */
export function helpAsked(argv) {
    return argv.includes('--help') || argv.includes('-h');
}

/**
 * @param {{ command: string, args?: string, summary: string,
 *   options: { flag: string, text: string, example?: string }[],
 *   examples?: string[] }} spec
 * @returns {string}
 */
export function formatHelp({ command, args = '', summary, options = [], examples = [] }) {
    const lines = [`Usage: ${[command, args].filter(Boolean).join(' ')}`, '', summary];
    if (options.length > 0) {
        const width = Math.max(...options.map((o) => o.flag.length)) + 3;
        lines.push('', 'Options:');
        for (const o of options) {
            const example = o.example ? `  (e.g. ${o.example})` : '';
            lines.push(`  ${o.flag.padEnd(width)}${o.text}${example}`);
        }
    }
    if (examples.length > 0) {
        lines.push('', 'Examples:', ...examples.map((e) => `  ${e}`));
    }
    return `${lines.join('\n')}\n`;
}

/** Prints the help and exits when asked; otherwise does nothing. */
export function exitWithHelpIfAsked(spec, argv = process.argv.slice(2)) {
    if (!helpAsked(argv)) return;
    process.stdout.write(formatHelp(spec));
    process.exit(0);
}
