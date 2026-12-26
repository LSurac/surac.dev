// Builds the site and hands it the month of the build, which the footer shows as "Stand".
// It lives in src/ because the Dockerfile copies no other folder with code into the image build.
import { spawnSync } from 'node:child_process';

const month = new Date().toISOString().slice(0, 7);
const build = spawnSync(
  process.execPath,
  [
    'node_modules/@angular/cli/bin/ng.js',
    'build',
    `--define=BUILD_MONTH="${month}"`,
    ...process.argv.slice(2),
  ],
  { stdio: 'inherit' },
);
process.exit(build.status ?? 1);
