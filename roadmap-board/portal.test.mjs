/**
 * @fileoverview Automated verification test suite for the Medusa Master SSOT Portal,
 * Interactive Roadmap Board, and Sprint Reports Hub (`:3426`).
 *
 * Verifies:
 *  1. `generateDocsPortal()` produces all 14 HTML specifications + `MASTER_SSOT.html` + `index.html`.
 *  2. `generateSprintReports()` produces `sprint-reports/index.html`, `v1.1.0-phase1/index.html`, and `v1.0.0-rc2/index.html`.
 *  3. Top bar and watermark include both `/medusa-logo.png` and `/tangleclaw-logo.png`.
 *  4. `resolvePortalFile()` routes `/docs/MASTER_SSOT.html`, `/docs/`, `/roadmap/`, `/reports/`, `/reports/v1.1.0-phase1/`, `/reports/v1.0.0-rc2/`, and `/api/roadmap-live` accurately while blocking path traversal.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateDocsPortal } from './gen-docs-ssot.mjs';
import { generateSprintReports } from '../sprint-reports/gen-reports.mjs';
import { resolvePortalFile } from './serve-roadmap.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

test('Medusa SSOT Portal, Roadmap Board & Sprint Reports Hub verification', async (t) => {
  await t.test('generates all 14 canonical SSOT HTML docs with dual Medusa + TangleClaw logos', () => {
    const res = generateDocsPortal();
    assert.ok(res.count >= 14, `Expected at least 14 generated docs, got ${res.count}`);

    const masterHtml = fs.readFileSync(path.join(ROOT, 'docs-portal', 'MASTER_SSOT.html'), 'utf8');
    assert.match(masterHtml, /\/medusa-logo\.png/);
    assert.match(masterHtml, /\/tangleclaw-logo\.png/);
    assert.match(masterHtml, /TangleClaw'd into existence/);
    assert.match(masterHtml, /Medusa-Lane-C/);
    assert.match(masterHtml, /\/reports\/v1\.1\.0-phase1\//);
  });

  await t.test('generates Sprint Reports Hub and v1.1.0-phase1 + v1.0.0-rc2 reports', () => {
    generateSprintReports();
    const hubHtml = fs.readFileSync(path.join(ROOT, 'sprint-reports', 'index.html'), 'utf8');
    const p1Html = fs.readFileSync(path.join(ROOT, 'sprint-reports', 'v1.1.0-phase1', 'index.html'), 'utf8');
    const rc2Html = fs.readFileSync(path.join(ROOT, 'sprint-reports', 'v1.0.0-rc2', 'index.html'), 'utf8');

    assert.match(hubHtml, /v1\.1\.0-phase1/);
    assert.match(hubHtml, /v1\.0\.0-rc2/);
    assert.match(p1Html, /68\.23%/);
    assert.match(p1Html, /Scenario 10/);
    assert.match(rc2Html, /c360ef6/);
  });

  await t.test('resolves all portal routes and blocks directory traversal', () => {
    assert.ok(resolvePortalFile('/docs/MASTER_SSOT.html')?.endsWith('MASTER_SSOT.html'));
    assert.ok(resolvePortalFile('/docs/')?.endsWith(path.join('docs-portal', 'index.html')));
    assert.ok(resolvePortalFile('/roadmap/')?.endsWith(path.join('roadmap-board', 'index.html')));
    assert.ok(resolvePortalFile('/reports/')?.endsWith(path.join('sprint-reports', 'index.html')));
    assert.ok(resolvePortalFile('/reports/v1.1.0-phase1/')?.endsWith(path.join('v1.1.0-phase1', 'index.html')));
    assert.ok(resolvePortalFile('/reports/v1.0.0-rc2/')?.endsWith(path.join('v1.0.0-rc2', 'index.html')));
    assert.equal(resolvePortalFile('/api/roadmap-live'), '__LIVE_API__');
    assert.equal(resolvePortalFile('/../../etc/passwd'), null);
  });
});
