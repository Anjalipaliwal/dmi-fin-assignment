// Starts json-server and the Angular dev server together, and stops both on Ctrl+C.
import { spawn } from 'node:child_process';
import path from 'node:path';

// Path to a local CLI binary, with the Windows .cmd suffix when needed.
const bin = (name) =>
  path.resolve('node_modules/.bin', process.platform === 'win32' ? `${name}.cmd` : name);

const children = [
  spawn(bin('json-server'), ['--watch', 'db/db.json', '--port', '3000', '--delay', '350'], {
    stdio: 'inherit',
  }),
  spawn(bin('ng'), ['serve'], { stdio: 'inherit' }),
];

// Stops both child processes.
function shutdown() {
  for (const child of children) {
    child.kill('SIGTERM');
  }
}

process.on('SIGINT', () => {
  shutdown();
  process.exit(0);
});
process.on('SIGTERM', () => {
  shutdown();
  process.exit(0);
});

for (const child of children) {
  child.on('exit', (code) => {
    if (code && code !== 0) {
      shutdown();
      process.exit(code);
    }
  });
}
