import { execSync } from 'child_process';
import path from 'path';

function main(): void {
  const root = path.resolve(__dirname, '..', '..');
  execSync('npx vsce package --no-dependencies', {
    cwd: root,
    stdio: 'inherit'
  });
}

main();
