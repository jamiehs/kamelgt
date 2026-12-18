import { createInterface } from 'readline';

export function prompt(question, completions) {
    const options = { input: process.stdin, output: process.stdout };
    if (completions) {
        options.completer = (line) => {
            const hits = completions.filter((c) => c.startsWith(line));
            return [hits.length ? hits : completions, line];
        };
    }
    const rl = createInterface(options);
    // readline swallows Ctrl-C at a prompt; pass it on, so the script's own
    // cancel handling (or the default, exiting) runs.
    rl.on('SIGINT', () => {
        rl.close();
        process.kill(process.pid, 'SIGINT');
    });
    return new Promise((resolve) =>
        rl.question(question, (answer) => {
            rl.close();
            resolve(answer.trim());
        }),
    );
}
