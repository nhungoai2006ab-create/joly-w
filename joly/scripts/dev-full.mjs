import { spawn } from 'node:child_process';

function run(command, args) {
    const child = spawn(command, args, {
        stdio: 'inherit',
        shell: true
    });

    child.on('exit', (code) => {
        if (code && code !== 0) {
            process.exitCode = code;
        }
    });

    return child;
}

const api = run('node', ['server/tracking-api.mjs']);
const vite = run('npx', ['vite']);

function shutdown() {
    api.kill();
    vite.kill();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
