import { spawn } from 'node:child_process';
import process from 'node:process';

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

const API_URL = process.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const WEB_URL = 'http://localhost:5173';
const HEALTH_URL = `${API_URL.replace(/\/$/, '')}/health`;

console.log('');
console.log('====================================================');
console.log('  AlgoVision AI — Local Development Launcher');
console.log('====================================================');
console.log(`  Frontend (Web): ${WEB_URL}`);
console.log(`  Backend  (API): ${API_URL}`);
console.log(`  Health Check  : ${HEALTH_URL}`);
console.log('----------------------------------------------------');
console.log('  Starting apps/api and apps/web concurrently...');
console.log('');

const children = [];
let shuttingDown = false;

function startWorkspace(name, workspace) {
  const child = spawn(npmCmd, ['--workspace', workspace, 'run', 'dev'], {
    stdio: 'inherit',
    env: process.env,
    shell: isWindows,
  });

  child.on('exit', (code, signal) => {
    if (!shuttingDown && code !== 0 && code !== null) {
      console.error(`[dev] ${name} exited unexpectedly with code ${code} (signal: ${signal ?? 'none'})`);
      shutdown(code);
    }
  });

  children.push(child);
  return child;
}

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;

  for (const child of children) {
    if (child.pid && !child.killed) {
      try {
        if (isWindows) {
          spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
        } else {
          child.kill('SIGTERM');
        }
      } catch {
        // Ignore cleanup errors
      }
    }
  }

  setTimeout(() => process.exit(exitCode), 300);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

startWorkspace('apps/api', 'apps/api');
startWorkspace('apps/web', 'apps/web');

async function pollHealth() {
  for (let attempt = 0; attempt < 25; attempt++) {
    if (shuttingDown) return;
    try {
      const res = await fetch(HEALTH_URL);
      if (res.ok) {
        const data = await res.json();
        const services = data.services || {};
        console.log('');
        console.log('[dev] Backend readiness confirmed:');
        console.log(`      Database : ${services.database?.connected ? 'Connected' : 'Degraded / Not configured'}`);
        console.log(`      Execution: ${services.execution?.configured ? `Configured (${services.execution.provider})` : 'Not configured'}`);
        console.log(`      AI Tutor : ${services.aiTutor?.configured ? `Configured (${services.aiTutor.provider})` : 'Not configured'}`);
        console.log('');
        return;
      }
    } catch {
      // Wait for backend to bind port
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
}

void pollHealth();
