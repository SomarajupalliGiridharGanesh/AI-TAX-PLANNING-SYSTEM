import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const port = 3101;
const server = spawn(process.execPath, [require.resolve('next/dist/bin/next'), 'start', '-p', String(port)], {
  stdio: 'inherit',
  env: { ...process.env, NODE_ENV: 'production' },
});

try {
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt++) {
    if (server.exitCode !== null) throw new Error('Production server exited early');
    try {
      const response = await fetch(`http://127.0.0.1:${port}/`);
      if (response.ok) {
        const html = await response.text();
        if (!html.includes('FIA')) throw new Error('FIA landing page was not rendered');
        ready = true;
        break;
      }
    } catch (error) {
      if (error.message === 'FIA landing page was not rendered') throw error;
    }
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  if (!ready) throw new Error('Production server did not become ready');
  const response = await fetch(`http://127.0.0.1:${port}/api/reports`);
  const reports = await response.json();
  if (!response.ok || !Array.isArray(reports.data)) throw new Error('Reports endpoint failed');
  console.log('Production smoke checks passed.');
} finally {
  server.kill();
}
