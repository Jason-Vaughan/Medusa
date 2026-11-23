#!/usr/bin/env node
/**
 * @fileoverview Branded HTML Documentation & Master SSOT Generator (`gen-docs-ssot.mjs`).
 * Converts Medusa's canonical Markdown documents (`MASTER_SSOT.md`, `PROJECT_DOCUMENTS.md`,
 * `.tangleclaw/plans/*.md`, `docs/research/*.md`, `benchmarks/agent-communication/results/BENCHMARK_REPORT.md`,
 * `WS_CONSUMER_CONTRACT.md`, `CHANGELOG.md`, `README.md`) into TangleClaw-branded HTML pages served at
 * `http://cursatory.tail123678.ts.net:3426/docs/` with a unified top navigation bar (Medusa + TangleClaw logos),
 * background watermark, and 4-tile Command Center hero.
 *
 * TangleClaw'd into existence — Built by TangleClaw (Project: Medusa-PM #2)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DOCS_OUT = path.join(ROOT, 'docs-portal');

const DOC_PAGE_CSS = `
  :root {
    --bg: #070b14;
    --bg-card: #0f172a;
    --bg-card-alt: #131c31;
    --border: #1e293b;
    --border-hi: #334155;
    --text: #f8fafc;
    --text-muted: #94a3b8;
    --cyan: #38bdf8;
    --green: #34d399;
    --purple: #c084fc;
    --amber: #fbbf24;
    --rose: #fb7185;
  }
  * { box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, sans-serif;
    background: radial-gradient(circle at 15% 0%, #0f1f3d 0%, var(--bg) 45%);
    color: var(--text);
    line-height: 1.62;
    min-height: 100vh;
  }
  a { color: var(--cyan); text-decoration: none; }
  a:hover { text-decoration: underline; }
  .tc-bg-watermark {
    position: fixed;
    inset: 0;
    z-index: 0;
    pointer-events: none;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4vw;
    overflow: hidden;
  }
  .tc-bg-watermark img {
    width: min(44vw, 520px);
    height: min(44vw, 520px);
    object-fit: contain;
    opacity: 0.065;
    filter: drop-shadow(0 0 48px rgba(56, 189, 248, 0.16));
    user-select: none;
  }
  .doc-nav {
    position: sticky;
    top: 0;
    z-index: 100;
    background: rgba(7, 11, 20, 0.9);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--border);
    padding: 0.7rem 1.4rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.75rem;
  }
  .doc-brand {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    font-weight: 800;
    font-size: 0.96rem;
    color: var(--text);
  }
  .doc-brand:hover { text-decoration: none; }
  .doc-brand img.logo-medusa {
    width: 30px;
    height: 30px;
    border-radius: 7px;
    object-fit: contain;
    background: rgba(52, 211, 153, 0.12);
    border: 1px solid rgba(52, 211, 153, 0.4);
    padding: 2px;
  }
  .doc-brand img.logo-tc {
    width: 28px;
    height: 28px;
    border-radius: 6px;
    object-fit: contain;
  }
  .doc-brand-badge {
    padding: 0.18rem 0.55rem;
    border-radius: 7px;
    background: linear-gradient(135deg, var(--green), var(--cyan));
    color: #070b14;
    font-weight: 900;
    font-size: 0.78rem;
    letter-spacing: 0.04em;
  }
  .doc-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.95rem;
    font-size: 0.84rem;
    font-weight: 600;
  }
  .doc-links a { color: var(--text-muted); }
  .doc-links a:hover { color: var(--cyan); text-decoration: none; }
  .doc-main {
    position: relative;
    z-index: 1;
    max-width: 1160px;
    margin: 0 auto;
    padding: 2rem 1.25rem 4rem;
  }
  .ssot-hero {
    background: linear-gradient(145deg, rgba(15, 23, 42, 0.96), rgba(30, 27, 75, 0.72));
    border: 1px solid var(--border-hi);
    border-radius: 16px;
    padding: 1.5rem 1.75rem;
    margin-bottom: 1.75rem;
    box-shadow: 0 18px 44px rgba(0, 0, 0, 0.4);
  }
  .ssot-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
    gap: 0.85rem;
    margin-top: 1rem;
  }
  .ssot-tile {
    background: rgba(15, 23, 42, 0.88);
    border: 1px solid var(--border-hi);
    border-radius: 12px;
    padding: 0.9rem 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    transition: border-color 0.15s, transform 0.15s;
  }
  .ssot-tile:hover {
    border-color: var(--cyan);
    transform: translateY(-2px);
    text-decoration: none;
  }
  .ssot-tile strong { color: var(--text); font-size: 0.95rem; }
  .ssot-tile span { color: var(--text-muted); font-size: 0.8rem; }
  .doc-card-wrap {
    background: var(--bg-card);
    border: 1px solid var(--border-hi);
    border-radius: 16px;
    padding: 2rem 2.2rem;
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.35);
  }
  h1, h2, h3, h4 { color: var(--text); line-height: 1.28; }
  h1 { font-size: 1.85rem; margin-top: 0; border-bottom: 1px solid var(--border); padding-bottom: 0.65rem; }
  h2 { font-size: 1.35rem; margin-top: 2rem; border-bottom: 1px solid var(--border); padding-bottom: 0.4rem; color: var(--cyan); }
  h3 { font-size: 1.1rem; margin-top: 1.4rem; color: var(--green); }
  p, li { color: #dbeafe; }
  code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.86em;
    background: rgba(148, 163, 184, 0.16);
    padding: 0.12rem 0.38rem;
    border-radius: 5px;
    color: #f1f5f9;
  }
  pre {
    background: #050811;
    border: 1px solid var(--border-hi);
    border-radius: 10px;
    padding: 1rem 1.15rem;
    overflow-x: auto;
  }
  pre code { background: none; padding: 0; color: #e2e8f0; }
  blockquote {
    margin: 1rem 0;
    padding: 0.85rem 1.15rem;
    border-left: 4px solid var(--cyan);
    background: rgba(56, 189, 248, 0.08);
    border-radius: 0 10px 10px 0;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 1.15rem 0;
    font-size: 0.88rem;
    background: var(--bg-card-alt);
    border: 1px solid var(--border-hi);
    border-radius: 10px;
    overflow: hidden;
  }
  th, td {
    padding: 0.6rem 0.75rem;
    text-align: left;
    border-bottom: 1px solid var(--border);
    vertical-align: top;
  }
  th {
    background: rgba(56, 189, 248, 0.14);
    color: var(--cyan);
    font-weight: 700;
    text-transform: uppercase;
    font-size: 0.76rem;
    letter-spacing: 0.04em;
  }
  tr:last-child td { border-bottom: none; }
  hr { border: 0; border-top: 1px solid var(--border-hi); margin: 1.75rem 0; }
  .doc-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
    gap: 1rem;
    margin-top: 1.25rem;
  }
  .doc-card {
    background: var(--bg-card-alt);
    border: 1px solid var(--border-hi);
    border-radius: 12px;
    padding: 1.1rem 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }
  .doc-card:hover { border-color: var(--cyan); text-decoration: none; }
  .doc-card strong { color: var(--text); font-size: 1rem; }
  .doc-card span { color: var(--text-muted); font-size: 0.83rem; }
  .doc-footer {
    margin-top: 2rem;
    padding-top: 1rem;
    border-top: 1px solid var(--border);
    text-align: center;
    color: var(--text-muted);
    font-size: 0.82rem;
  }
`;

/**
 * Escapes HTML special characters.
 * @param {string} str - Input string.
 * @returns {string} Escaped HTML string.
 */
export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Converts inline Markdown syntax (links, code, bold, italic) to HTML.
 * Automatically rewrites relative `.md` links to `.html` links in `/docs/`.
 * @param {string} line - Raw line text.
 * @returns {string} HTML string.
 */
export function renderInlineMd(line) {
  let out = escapeHtml(line);
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label, href) => {
    let cleanHref = href.trim();
    if (!cleanHref.startsWith('http') && !cleanHref.startsWith('/') && cleanHref.endsWith('.md')) {
      const base = path.basename(cleanHref, '.md');
      cleanHref = `/docs/${base}.html`;
    }
    const target = cleanHref.startsWith('http') ? ' target="_blank" rel="noopener"' : '';
    return `<a href="${cleanHref}"${target}>${label}</a>`;
  });
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return out;
}

/**
 * Lightweight deterministic Markdown-to-HTML renderer for tables, lists, headings, blockquotes, and code blocks.
 * @param {string} md - Raw Markdown document string.
 * @returns {string} Rendered HTML body.
 */
export function renderMarkdownBody(md) {
  const lines = String(md).replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let inCode = false;
  let codeLines = [];
  let inUl = false;
  let inOl = false;
  let inQuote = false;
  let quoteLines = [];
  let tableRows = [];

  /** Flushes any active list. */
  const flushLists = () => {
    if (inUl) { out.push('</ul>'); inUl = false; }
    if (inOl) { out.push('</ol>'); inOl = false; }
  };

  /** Flushes any active blockquote. */
  const flushQuote = () => {
    if (inQuote) {
      const filtered = quoteLines.filter(l => !/^\[!(IMPORTANT|NOTE|TIP|WARNING|CAUTION)\]/i.test(l.trim()));
      out.push(`<blockquote>${filtered.map(l => `<p style="margin:.3rem 0;">${renderInlineMd(l)}</p>`).join('')}</blockquote>`);
      inQuote = false;
      quoteLines = [];
    }
  };

  /** Flushes any active Markdown table. */
  const flushTable = () => {
    if (tableRows.length > 0) {
      const parsed = tableRows
        .filter(r => !/^\|[\s:|-]+\|$/.test(r.trim()))
        .map(r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim()));
      if (parsed.length > 0) {
        const head = parsed[0];
        const body = parsed.slice(1);
        out.push('<table><thead><tr>' + head.map(h => `<th>${renderInlineMd(h)}</th>`).join('') + '</tr></thead>');
        if (body.length > 0) {
          out.push('<tbody>' + body.map(row => '<tr>' + row.map(c => `<td>${renderInlineMd(c)}</td>`).join('') + '</tr>').join('') + '</tbody>');
        }
        out.push('</table>');
      }
      tableRows = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine;
    if (line.trim().startsWith('```')) {
      flushLists();
      flushQuote();
      flushTable();
      if (!inCode) {
        inCode = true;
        codeLines = [];
      } else {
        out.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
        inCode = false;
        codeLines = [];
      }
      continue;
    }
    if (inCode) {
      codeLines.push(line);
      continue;
    }

    const stripped = line.trim();
    if (stripped.startsWith('>')) {
      flushLists();
      flushTable();
      inQuote = true;
      const qBody = stripped.replace(/^>+\s?/, '');
      if (qBody) quoteLines.push(qBody);
      continue;
    } else {
      flushQuote();
    }

    if (stripped.startsWith('|') && stripped.endsWith('|')) {
      flushLists();
      tableRows.push(stripped);
      continue;
    } else {
      flushTable();
    }

    if (!stripped) {
      flushLists();
      continue;
    }

    if (/^(---+|\*\*\*+|___+)$/.test(stripped)) {
      flushLists();
      out.push('<hr>');
      continue;
    }

    const mH = stripped.match(/^(#{1,4})\s+(.*)$/);
    if (mH) {
      flushLists();
      const lvl = mH[1].length;
      out.push(`<h${lvl}>${renderInlineMd(mH[2])}</h${lvl}>`);
      continue;
    }

    const mUl = stripped.match(/^[-*]\s+(.*)$/);
    if (mUl) {
      if (inOl) { out.push('</ol>'); inOl = false; }
      if (!inUl) { out.push('<ul>'); inUl = true; }
      out.push(`<li>${renderInlineMd(mUl[1])}</li>`);
      continue;
    }

    const mOl = stripped.match(/^\d+\.\s+(.*)$/);
    if (mOl) {
      if (inUl) { out.push('</ul>'); inUl = false; }
      if (!inOl) { out.push('<ol>'); inOl = true; }
      out.push(`<li>${renderInlineMd(mOl[1])}</li>`);
      continue;
    }

    flushLists();
    out.push(`<p>${renderInlineMd(stripped)}</p>`);
  }

  flushLists();
  flushQuote();
  flushTable();
  return out.join('\n');
}

/**
 * Wraps rendered HTML content in the branded TangleClaw + Medusa Documentation Portal layout.
 * @param {string} title - Page title.
 * @param {string} fileName - Canonical source filename.
 * @param {string} bodyHtml - Rendered body HTML.
 * @returns {string} Full HTML document.
 */
export function wrapDocPage(title, fileName, bodyHtml) {
  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(title)} · Medusa Master SSOT &amp; Documentation Portal</title>
  <style>${DOC_PAGE_CSS}</style>
</head>
<body>
  <div class="tc-bg-watermark" aria-hidden="true">
    <img src="/medusa-logo.png" onerror="this.onerror=null;this.src='/medusa-logo.svg'" alt="" />
    <img src="/tangleclaw-logo.png" onerror="this.onerror=null;this.src='https://raw.githubusercontent.com/Jason-Vaughan/project-assets/main/tangleclaw-logo.png'" alt="" />
  </div>
  <header class="doc-nav">
    <a class="doc-brand" href="/docs/MASTER_SSOT.html">
      <img class="logo-medusa" src="/medusa-logo.png" onerror="this.onerror=null;this.src='/medusa-logo.svg'" alt="Medusa" />
      <span class="doc-brand-badge">MEDUSA</span>
      <img class="logo-tc" src="/tangleclaw-logo.png" onerror="this.onerror=null;this.src='https://raw.githubusercontent.com/Jason-Vaughan/project-assets/main/tangleclaw-logo.png'" alt="TangleClaw" />
      <span>Medusa Master SSOT &amp; Docs · <em>TangleClaw'd into existence</em></span>
    </a>
    <nav class="doc-links">
      <a href="/docs/MASTER_SSOT.html" style="color:#fbbf24;font-weight:800;">⭐ Master SSOT</a>
      <a href="/docs/" style="color:#38bdf8;font-weight:700;">📚 All Docs (18)</a>
      <a href="/roadmap/" style="color:#c084fc;font-weight:700;">🗺️ Roadmap Board</a>
      <a href="/reports/" style="color:#34d399;font-weight:700;">📊 Sprint Reports Hub</a>
      <a href="/reports/v1.3.0/" style="color:#34d399;font-weight:800;">🟢 v1.3.0 Final Report</a>
      <a href="/docs/OBSERVER_LEDGER_MEDUSA_FLEET_2026.html" style="color:#fbbf24;font-weight:700;">🔭 O-Gate Ledger</a>
      <a href="/reports/v1.1.0-phase1/" style="color:#38bdf8;font-weight:700;">🔬 v1.1.0 Phase 1</a>
      <a href="/reports/v1.0.0-rc2/" style="color:#94a3b8;font-weight:700;">📄 v1.0.0-rc2</a>
      <a href="https://github.com/Jason-Vaughan/Medusa/milestones?state=closed" target="_blank" rel="noopener">🏁 Milestones (3/3)</a>
      <a href="https://github.com/Jason-Vaughan/Medusa" target="_blank" rel="noopener">🐙 GitHub Repo</a>
    </nav>
  </header>
  <main class="doc-main">
    <section class="ssot-hero">
      <div style="font-size:.76rem;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:#34d399;margin-bottom:.35rem;">
        ● SINGLE-BOOKMARK COMMAND CENTER · 100% SPRINT COMPLETION (v1.0.0-rc2 → v1.3.0) · 10/10 ISSUES CLOSED · O-GATE CERTIFIED
      </div>
      <div style="font-size:1.25rem;font-weight:800;color:#f8fafc;">Medusa Master Artifact, 9-Codec × Monad-1 Benchmark &amp; Observer Telemetry Navigator</div>
      <div class="ssot-grid">
        <a class="ssot-tile" href="/docs/MASTER_SSOT.html">
          <strong>⭐ Master SSOT Index</strong>
          <span>Single source of truth for all 4 shipped waves, 8 fleet lanes, charters, specs &amp; 10 closed GitHub issues</span>
        </a>
        <a class="ssot-tile" href="/roadmap/">
          <strong>🗺️ Interactive 4-Wave Roadmap</strong>
          <span>v1.0.0-rc2, v1.1.0, v1.2.0 &amp; v1.3.0 100% Shipped · PRs #65, #68, #69, #77–#82 Merged (@ 8bcd8534)</span>
        </a>
        <a class="ssot-tile" href="/reports/v1.3.0/">
          <strong>🟢 Final v1.3.0 Sprint Report</strong>
          <span>Full 8-section SPRINT_REPORT_CONTRACT v2.0.0 report (392 Jest + 153 Pytest PASS · 27 Live Monad-1 Evals)</span>
        </a>
        <a class="ssot-tile" href="/docs/OBSERVER_LEDGER_MEDUSA_FLEET_2026.html">
          <strong>🔭 O-Gate Observer Telemetry Ledger</strong>
          <span>11-Measure Process Audit by Medusa-Obsr (#171): 2h 18m total sprint, 20 R-Gate rounds, Top 3 Recommendations</span>
        </a>
      </div>
    </section>
    <div class="doc-card-wrap">
      ${bodyHtml}
    </div>
    <footer class="doc-footer">
      Document: <code>${escapeHtml(fileName)}</code> · <em>TangleClaw'd into existence — Built by TangleClaw (Project: Medusa-PM #2)</em> · Auto-synchronized on file save
    </footer>
  </main>
</body>
</html>`;
}

/**
 * Generates all HTML documentation pages into `docs-portal/` and syncs `MASTER_SSOT.md` across root and `.tangleclaw/plans/`.
 * @returns {{ count: number, generatedAt: string }} Summary of generated documentation files.
 */
export function generateDocsPortal() {
  fs.mkdirSync(DOCS_OUT, { recursive: true });

  const masterMd = fs.readFileSync(path.join(ROOT, 'PROJECT_DOCUMENTS.md'), 'utf8');
  fs.mkdirSync(path.join(ROOT, '.tangleclaw', 'plans'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'MASTER_SSOT.md'), masterMd, 'utf8');
  fs.writeFileSync(path.join(ROOT, '.tangleclaw', 'plans', 'MASTER_SSOT.md'), masterMd, 'utf8');
  fs.writeFileSync(path.join(ROOT, '.tangleclaw', 'plans', 'PROJECT_DOCUMENTS.md'), masterMd, 'utf8');
  if (fs.existsSync(path.join(ROOT, 'ROADMAP.md'))) {
    fs.copyFileSync(path.join(ROOT, 'ROADMAP.md'), path.join(ROOT, '.tangleclaw', 'plans', 'ROADMAP.md'));
  }

  const docSources = [
    { stem: 'MASTER_SSOT', rel: 'PROJECT_DOCUMENTS.md', category: '⭐ Master SSOT & Fleet Governance' },
    { stem: 'PROJECT_DOCUMENTS', rel: 'PROJECT_DOCUMENTS.md', category: '⭐ Master SSOT & Fleet Governance' },
    { stem: 'OBSERVER_LEDGER_MEDUSA_FLEET_2026', rel: '.tangleclaw/plans/OBSERVER_LEDGER_MEDUSA_FLEET_2026.md', category: '🔭 O-Gate Process & Telemetry Audit' },
    { stem: 'LANE_QUEUE', rel: 'LANE_QUEUE.md', category: '🗺️ Roadmap, Queue & Index' },
    { stem: 'FLEET_CHARTER', rel: '.tangleclaw/plans/FLEET_CHARTER.md', category: '⭐ Master SSOT & Fleet Governance' },
    { stem: 'FLEET_PROVISIONING_PACK', rel: '.tangleclaw/plans/FLEET_PROVISIONING_PACK.md', category: '⭐ Master SSOT & Fleet Governance' },
    { stem: 'TRAIN_1_CHARTER_v1.1.0', rel: '.tangleclaw/plans/TRAIN_1_CHARTER_v1.1.0.md', category: '🚆 Release Train Charters' },
    { stem: 'TRAIN_2_CHARTER_v1.2.0', rel: '.tangleclaw/plans/TRAIN_2_CHARTER_v1.2.0.md', category: '🚆 Release Train Charters' },
    { stem: 'TRAIN_3_CHARTER_v1.3.0', rel: '.tangleclaw/plans/TRAIN_3_CHARTER_v1.3.0.md', category: '🚆 Release Train Charters' },
    { stem: 'ROADMAP', rel: 'ROADMAP.md', category: '🗺️ Roadmap, Queue & Index' },
    { stem: 'LIVE_MODEL_MATRIX_REPORT', rel: 'benchmarks/agent-communication/results/LIVE_MODEL_MATRIX_REPORT.md', category: '🔬 Agent Communication Research & Benchmarks' },
    { stem: 'TANGLECLAW_AIDER_INTEGRATION_FEEDBACK', rel: 'docs/research/TANGLECLAW_AIDER_INTEGRATION_FEEDBACK.md', category: '🔬 Agent Communication Research & Benchmarks' },
    { stem: 'BENCHMARK_REPORT', rel: 'benchmarks/agent-communication/results/BENCHMARK_REPORT.md', category: '🔬 Agent Communication Research & Benchmarks' },
    { stem: 'AGENT_COMMUNICATION_RESEARCH', rel: 'docs/research/AGENT_COMMUNICATION_RESEARCH.md', category: '🔬 Agent Communication Research & Benchmarks' },
    { stem: 'TANGLECLAW_CODEC_INTEGRATION_SPEC', rel: 'docs/research/TANGLECLAW_CODEC_INTEGRATION_SPEC.md', category: '🔬 Agent Communication Research & Benchmarks' },
    { stem: 'issue_71_agent_communication_research', rel: '.tangleclaw/plans/issue_71_agent_communication_research.md', category: '🔬 Agent Communication Research & Benchmarks' },
    { stem: 'WS_CONSUMER_CONTRACT', rel: 'WS_CONSUMER_CONTRACT.md', category: '📦 Protocol Contracts & Changelog' },
    { stem: 'CHANGELOG', rel: 'CHANGELOG.md', category: '📦 Protocol Contracts & Changelog' },
    { stem: 'README', rel: 'README.md', category: '📦 Protocol Contracts & Changelog' },
  ];

  const cards = [];
  for (const item of docSources) {
    const absPath = path.join(ROOT, item.rel);
    if (!fs.existsSync(absPath)) continue;
    const mdText = fs.readFileSync(absPath, 'utf8');
    const mTitle = mdText.match(/^#\s+(.+)$/m);
    const title = mTitle ? mTitle[1].trim() : item.stem;
    const html = wrapDocPage(title, item.rel, renderMarkdownBody(mdText));
    fs.writeFileSync(path.join(DOCS_OUT, `${item.stem}.html`), html, 'utf8');
    if (item.stem !== 'PROJECT_DOCUMENTS') {
      cards.push(
        `<a class="doc-card" href="/docs/${escapeHtml(item.stem)}.html">` +
        `<strong>${escapeHtml(item.stem)}.md</strong>` +
        `<span>${escapeHtml(title.slice(0, 98))}</span>` +
        `<span style="margin-top:4px;color:#38bdf8;font-size:.76rem;">${escapeHtml(item.category)} · ${escapeHtml(item.rel)}</span>` +
        `</a>`
      );
    }
  }

  const indexBody = renderMarkdownBody(masterMd) +
    `<hr><h2>📚 Complete Canonical Document Library (${cards.length} Specifications)</h2>` +
    `<div class="doc-grid">${cards.join('')}</div>`;
  const indexHtml = wrapDocPage('Medusa Master SSOT & Documentation Portal', 'PROJECT_DOCUMENTS.md', indexBody);
  fs.writeFileSync(path.join(DOCS_OUT, 'index.html'), indexHtml, 'utf8');
  fs.writeFileSync(path.join(DOCS_OUT, 'MASTER_SSOT.html'), indexHtml, 'utf8');
  console.log(`Generated ${cards.length} SSOT documentation pages in docs-portal/`);
  return { count: cards.length, generatedAt: new Date().toISOString() };
}

if (process.argv[1] === __filename) {
  generateDocsPortal();
}
