#!/usr/bin/env node
/**
 * @fileoverview Static HTTP server & auto-regenerating watcher for the Medusa Master SSOT Portal,
 * Interactive Roadmap Board, and Autonomous Sprint Reports Hub (`:3426`).
 *
 * Routes served:
 *  - `/`, `/roadmap`, `/roadmap/` -> `roadmap-board/index.html`
 *  - `/docs`, `/docs/`, `/docs/<name>.html` -> `docs-portal/<name>.html` (auto-regenerated on markdown edit!)
 *  - `/reports`, `/reports/`, `/reports/<version>/` -> `sprint-reports/...`
 *  - `/api/roadmap-live` -> Live GitHub issue/milestone state + last-regeneration timestamp
 *  - `/medusa-logo.png`, `/medusa-logo.svg`, `/tangleclaw-logo.png` -> Brand logos
 *
 * TangleClaw'd into existence — Built by TangleClaw (Project: Medusa-PM #2)
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { generateDocsPortal } from './gen-docs-ssot.mjs';
import { generateSprintReports } from '../sprint-reports/gen-reports.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const REPORTS_DIR = path.join(ROOT, 'sprint-reports');
const DOCS_DIR = path.join(ROOT, 'docs-portal');

const PORT = Number(process.env.PORT || 3426);
const HOST = process.env.HOST || '0.0.0.0';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

let liveStateCache = {
  syncedAt: new Date().toISOString(),
  docsGeneratedAt: new Date().toISOString(),
  issues: [],
};

/**
 * Refreshes live GitHub issue status for `Jason-Vaughan/Medusa` in the background.
 */
function refreshGitHubLiveState() {
  execFile('gh', ['issue', 'list', '--repo', 'Jason-Vaughan/Medusa', '--state', 'all', '--limit', '30', '--json', 'number,title,state,updatedAt'], { timeout: 8000 }, (err, stdout) => {
    if (!err && stdout) {
      try {
        const parsed = JSON.parse(stdout);
        liveStateCache = {
          ...liveStateCache,
          syncedAt: new Date().toISOString(),
          issues: parsed,
        };
      } catch (_e) {
        // Ignore JSON parse error
      }
    }
  });
}

/**
 * Sets up automatic regeneration of `docs-portal/` whenever canonical Markdown files change.
 */
function setupAutoRegeneration() {
  const watchTargets = [
    path.join(ROOT, 'PROJECT_DOCUMENTS.md'),
    path.join(ROOT, 'ROADMAP.md'),
    path.join(ROOT, 'CHANGELOG.md'),
    path.join(ROOT, 'docs', 'research'),
  ];

  let debounceTimer = null;
  const triggerRegen = () => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      try {
        const res = generateDocsPortal();
        generateSprintReports();
        liveStateCache.docsGeneratedAt = res.generatedAt;
        liveStateCache.syncedAt = new Date().toISOString();
      } catch (err) {
        console.error('Auto-regeneration error:', err.message);
      }
    }, 250);
  };

  for (const target of watchTargets) {
    if (fs.existsSync(target)) {
      try {
        fs.watch(target, { persistent: false }, triggerRegen);
      } catch (_e) {
        // Ignore platform watch limitations
      }
    }
  }
}

/**
 * Resolves a request pathname to a safe local file path across `roadmap-board/`, `docs-portal/`, and `sprint-reports/`.
 * @param {string} urlPath - Request URL pathname.
 * @returns {string|null} Absolute file path or null if outside allowed directories.
 */
export function resolvePortalFile(urlPath) {
  let reqPath = (urlPath || '/').split('?')[0];

  if (reqPath === '/api/roadmap-live') {
    return '__LIVE_API__';
  }

  if (reqPath === '/docs' || reqPath === '/docs/') {
    const p = path.join(DOCS_DIR, 'index.html');
    if (fs.existsSync(p)) return p;
  }
  if (reqPath.startsWith('/docs/')) {
    let relDoc = reqPath.slice('/docs/'.length);
    if (relDoc.endsWith('/')) relDoc += 'index.html';
    if (!path.extname(relDoc)) {
      const htmlCandidate = path.resolve(DOCS_DIR, `${relDoc}.html`);
      if (htmlCandidate.startsWith(DOCS_DIR) && fs.existsSync(htmlCandidate)) return htmlCandidate;
    } else if (relDoc.endsWith('.md')) {
      const htmlCandidate = path.resolve(DOCS_DIR, relDoc.replace(/\.md$/, '.html'));
      if (htmlCandidate.startsWith(DOCS_DIR) && fs.existsSync(htmlCandidate)) return htmlCandidate;
    }
    const candidateDoc = path.resolve(DOCS_DIR, relDoc);
    if (candidateDoc.startsWith(DOCS_DIR) && fs.existsSync(candidateDoc) && fs.statSync(candidateDoc).isFile()) {
      return candidateDoc;
    }
  }

  if (reqPath === '/reports' || reqPath === '/reports/') {
    const p = path.join(REPORTS_DIR, 'index.html');
    if (fs.existsSync(p)) return p;
  }
  if (reqPath.startsWith('/reports/')) {
    let rel = reqPath.slice('/reports/'.length);
    if (rel.endsWith('/')) rel += 'index.html';
    else if (!path.extname(rel)) rel += '/index.html';
    const candidate = path.resolve(REPORTS_DIR, rel);
    if (candidate.startsWith(REPORTS_DIR) && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }

  if (reqPath === '/' || reqPath === '/index.html' || reqPath === '/roadmap' || reqPath === '/roadmap/' || reqPath === '/roadmap/index.html') {
    reqPath = '/index.html';
  }

  const filePath = path.resolve(__dirname, '.' + reqPath);
  if (!filePath.startsWith(__dirname)) return null;
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) return filePath;
  return null;
}

/**
 * Creates the HTTP server instance for the Medusa Portal.
 * @returns {import('node:http').Server} HTTP server.
 */
export function createPortalServer() {
  return http.createServer((req, res) => {
    const resolved = resolvePortalFile(req.url || '/');
    if (resolved === '__LIVE_API__') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache' });
      res.end(JSON.stringify(liveStateCache));
      return;
    }
    if (!resolved) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    fs.readFile(resolved, (err, buf) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
      }
      const ext = path.extname(resolved).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': 'no-cache',
      });
      res.end(buf);
    });
  });
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(__filename)) {
  generateDocsPortal();
  generateSprintReports();
  refreshGitHubLiveState();
  setInterval(refreshGitHubLiveState, 45000).unref();
  setupAutoRegeneration();

  const server = createPortalServer();
  server.listen(PORT, HOST, () => {
    console.log(`Medusa SSOT Portal, Roadmap Board & Sprint Reports Hub listening on http://${HOST}:${PORT}`);
  });
}
