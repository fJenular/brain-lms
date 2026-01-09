#!/usr/bin/env node
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const port = process.argv[2] || process.env.PORT || '3000';
const cwd = process.cwd();

function log(...args) { console.log('[kill-port]', ...args); }

function removeLock() {
  try {
    const lockPath = path.join(cwd, '.next', 'dev', 'lock');
    if (fs.existsSync(lockPath)) {
      log('Removing lock file:', lockPath);
      fs.unlinkSync(lockPath);
    }
  } catch (err) {
    console.warn('[kill-port] Failed to remove lock file:', err.message || err);
  }
}

if (process.platform === 'win32') {
  try {
    // Find processes listening on the port
    const out = execSync(`netstat -ano -p tcp | findstr ":${port} "`, { encoding: 'utf8' });
    const lines = out.trim().split(/\r?\n/).filter(Boolean);
    const pids = new Set();
    for (const line of lines) {
      const parts = line.trim().split(/\s+/);
      const pid = parts[parts.length - 1];
      if (pid && !isNaN(Number(pid)) && Number(pid) !== process.pid) pids.add(pid);
    }
    if (pids.size === 0) {
      log(`No processes found listening on port ${port}.`);
      removeLock();
      process.exit(0);
    }
    for (const pid of pids) {
      try {
        log(`Killing PID ${pid} (port ${port})`);
        execSync(`taskkill /PID ${pid} /F`);
      } catch (e) {
        console.warn('[kill-port] Failed to kill PID', pid, e.message || e);
      }
    }
    removeLock();
  } catch (err) {
    // findstr returns non-zero if no matches
    log(`No netstat entry for port ${port}. Attempting lock removal.`);
    removeLock();
  }
} else {
  try {
    // Use lsof to find PIDs on the port
    const out = execSync(`lsof -i :${port} -t`, { encoding: 'utf8' }).trim();
    if (!out) {
      log(`No processes found listening on port ${port}.`);
      removeLock();
      process.exit(0);
    }
    const pids = out.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    for (const pid of pids) {
      if (Number(pid) === process.pid) continue;
      try {
        log(`Killing PID ${pid} (port ${port})`);
        process.kill(Number(pid), 'SIGKILL');
      } catch (e) {
        console.warn('[kill-port] Failed to kill PID', pid, e.message || e);
      }
    }
    removeLock();
  } catch (err) {
    log(`No lsof entry for port ${port} or lsof not available. Attempting lock removal.`);
    removeLock();
  }
}

process.exit(0);
