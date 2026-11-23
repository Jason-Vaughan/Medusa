#!/usr/bin/env node
/**
 * @fileoverview Canonical 8-Section TangleClaw Sprint Report Generator (`SPRINT_REPORT_CONTRACT v2.0.0`)
 * for Medusa (`Medusa-PM #2`).
 * Generates:
 *  - `sprint-reports/index.html` (Autonomous Sprint Reports Hub)
 *  - `sprint-reports/v1.1.0-phase1/index.html` (`#71` Phase 1 5-Codec Benchmark & 8-Lane Fleet Report)
 *  - `sprint-reports/v1.0.0-rc2/index.html` (`#64, #66, #67` Production Hardening Sprint Report)
 *
 * TangleClaw'd into existence — Built by TangleClaw (Project: Medusa-PM #2)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const REPORTS_OUT = path.join(ROOT, 'sprint-reports');

const CSS = `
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
      --indigo: #818cf8;
    }
    [data-theme="light"] {
      --bg: #f8fafc;
      --bg-card: #ffffff;
      --bg-card-alt: #f1f5f9;
      --border: #cbd5e1;
      --border-hi: #94a3b8;
      --text: #0f172a;
      --text-muted: #475569;
    }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, Helvetica, Arial, sans-serif;
      background: radial-gradient(circle at 15% 0%, #0f1f3d 0%, var(--bg) 45%);
      color: var(--text);
      line-height: 1.55;
    }
    a { color: var(--cyan); text-decoration: none; }
    a:hover { text-decoration: underline; }
    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.88em;
      background: rgba(148, 163, 184, 0.14);
      padding: 0.12rem 0.38rem;
      border-radius: 5px;
      color: #e2e8f0;
    }
    .topnav {
      position: sticky; top: 0; z-index: 100;
      background: rgba(7, 11, 20, 0.9);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border);
      padding: 0.7rem 1.5rem;
    }
    .topnav-inner {
      width: 100%; max-width: 1280px; margin: 0 auto;
      display: flex; align-items: center; justify-content: space-between;
      flex-wrap: wrap; gap: 0.75rem;
    }
    .brand { display: flex; align-items: center; gap: 0.65rem; font-weight: 800; font-size: 1.02rem; color: var(--text); }
    .brand img.logo-medusa {
      width: 34px; height: 34px; border-radius: 8px; object-fit: contain;
      background: rgba(52, 211, 153, 0.12); border: 1px solid rgba(52, 211, 153, 0.4); padding: 2px;
    }
    .brand img.logo-tc {
      width: 30px; height: 30px; border-radius: 7px; object-fit: contain;
    }
    .brand-badge {
      padding: 0.22rem 0.6rem; border-radius: 8px;
      background: linear-gradient(135deg, var(--green), var(--cyan));
      color: #070b14; font-weight: 900; display: flex; align-items: center; justify-content: center; font-size: 0.82rem;
    }
    .nav-links { display: flex; gap: 1rem; flex-wrap: wrap; font-size: 0.84rem; font-weight: 600; }
    .nav-links a { color: var(--text-muted); transition: color 0.15s; }
    .nav-links a:hover { color: var(--cyan); text-decoration: none; }
    .nav-actions { display: flex; gap: 0.5rem; align-items: center; }
    .tc-bg-watermark { position: fixed; inset: 0; z-index: 0; pointer-events: none; display: flex; align-items: center; justify-content: center; gap: 4vw; overflow: hidden; }
    .tc-bg-watermark img { width: min(44vw, 520px); height: min(44vw, 520px); object-fit: contain; opacity: 0.065; filter: drop-shadow(0 0 48px rgba(56, 189, 248, 0.16)); user-select: none; -webkit-user-drag: none; }
    .container { position: relative; z-index: 1; max-width: 1220px; margin: 0 auto; padding: 2rem 1.25rem 4rem; }
    .hero {
      background: linear-gradient(145deg, rgba(15, 23, 42, 0.96), rgba(30, 27, 75, 0.72));
      border: 1px solid var(--border-hi); border-radius: 18px;
      padding: 2.25rem 2rem; margin-bottom: 2rem;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
    }
    .eyebrow {
      display: inline-flex; align-items: center; gap: 0.5rem;
      background: rgba(52, 211, 153, 0.12); border: 1px solid rgba(52, 211, 153, 0.4);
      color: var(--green); font-size: 0.76rem; font-weight: 700;
      text-transform: uppercase; letter-spacing: 0.05em;
      padding: 0.28rem 0.75rem; border-radius: 999px; margin-bottom: 0.9rem;
    }
    .hero h1 { margin: 0 0 0.65rem; font-size: clamp(1.75rem, 3.2vw, 2.45rem); letter-spacing: -0.02em; line-height: 1.18; }
    .hero-sub { margin: 0 0 1.4rem; color: #cbd5e1; font-size: 1.02rem; max-width: 980px; }
    .meta-bar { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1.4rem; }
    .meta-pill {
      background: rgba(15, 23, 42, 0.85); border: 1px solid var(--border-hi);
      border-radius: 8px; padding: 0.35rem 0.7rem; font-size: 0.8rem; color: #cbd5e1;
    }
    .meta-pill span { color: var(--text-muted); font-weight: 600; margin-right: 0.25rem; }
    .btn {
      display: inline-flex; align-items: center; gap: 0.45rem;
      padding: 0.5rem 0.9rem; border-radius: 10px; font-size: 0.84rem; font-weight: 600;
      border: 1px solid var(--border-hi); background: var(--bg-card); color: var(--text); cursor: pointer;
    }
    .btn-primary { background: linear-gradient(135deg, #0284c7, #2563eb); border-color: #38bdf8; color: #fff; }
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(235px, 1fr)); gap: 1rem; }
    .kpi-card {
      background: rgba(15, 23, 42, 0.85); border: 1px solid var(--border);
      border-radius: 14px; padding: 1.1rem 1.2rem; position: relative; overflow: hidden;
    }
    .kpi-card::before {
      content: ""; position: absolute; top: 0; left: 0; right: 0; height: 3px;
      background: linear-gradient(90deg, var(--cyan), var(--green));
    }
    .kpi-label { font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted); font-weight: 600; }
    .kpi-value { font-size: 1.55rem; font-weight: 800; margin: 0.25rem 0 0.2rem; color: var(--text); letter-spacing: -0.02em; }
    .kpi-value.cyan { color: var(--cyan); }
    .kpi-value.green { color: var(--green); }
    .kpi-value.purple { color: var(--purple); }
    .kpi-value.amber { color: var(--amber); }
    .kpi-sub { font-size: 0.82rem; color: #cbd5e1; }
    .section {
      background: var(--bg-card); border: 1px solid var(--border);
      border-radius: 16px; padding: 1.75rem; margin-bottom: 1.75rem;
    }
    .section-header {
      display: flex; justify-content: space-between; align-items: flex-end;
      flex-wrap: wrap; gap: 0.75rem; margin-bottom: 1.25rem;
      border-bottom: 1px solid var(--border); padding-bottom: 0.85rem;
    }
    .section-title { margin: 0; font-size: 1.35rem; font-weight: 800; }
    .section-desc { margin: 0.25rem 0 0; color: var(--text-muted); font-size: 0.9rem; }
    .num {
      display: inline-flex; align-items: center; justify-content: center;
      background: rgba(56, 189, 248, 0.16); border: 1px solid rgba(56, 189, 248, 0.4);
      color: var(--cyan); font-size: 0.82rem; padding: 0.12rem 0.5rem; border-radius: 6px; margin-right: 0.45rem;
    }
    .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(380px, 1fr)); gap: 1.25rem; }
    .grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; }
    .card, .subcard {
      background: var(--bg-card-alt); border: 1px solid var(--border);
      border-radius: 12px; padding: 1.25rem;
    }
    .card h3, .subcard h3 { margin: 0 0 0.75rem; font-size: 1.05rem; }
    .subcard h4 { margin: 0 0 0.45rem; font-size: 0.96rem; color: var(--text); }
    .subcard p { margin: 0; font-size: 0.85rem; color: var(--text-muted); }
    .pillar-num { display: block; font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: var(--cyan); margin-bottom: 0.35rem; }
    .bar-row { margin-bottom: 0.95rem; }
    .bar-label-row { display: flex; justify-content: space-between; font-size: 0.84rem; margin-bottom: 0.3rem; gap: 0.5rem; }
    .bar-track { width: 100%; height: 12px; background: #090d16; border-radius: 999px; overflow: hidden; display: flex; }
    .bar-fill { height: 100%; }
    .bar-fill.green { background: linear-gradient(90deg, #10b981, #34d399); }
    .bar-fill.cyan { background: linear-gradient(90deg, #0284c7, #38bdf8); }
    .bar-fill.purple { background: linear-gradient(90deg, #7c3aed, #c084fc); }
    .bar-fill.amber { background: linear-gradient(90deg, #d97706, #fbbf24); }
    .bar-fill.rose { background: linear-gradient(90deg, #e11d48, #fb7185); }
    .badge {
      display: inline-flex; align-items: center; padding: 0.18rem 0.55rem;
      border-radius: 999px; font-size: 0.74rem; font-weight: 700; letter-spacing: 0.02em;
    }
    .badge-cyan, .badge-blue { background: rgba(56, 189, 248, 0.15); color: var(--cyan); border: 1px solid rgba(56, 189, 248, 0.35); }
    .badge-green { background: rgba(52, 211, 153, 0.15); color: var(--green); border: 1px solid rgba(52, 211, 153, 0.35); }
    .badge-purple { background: rgba(192, 132, 252, 0.15); color: var(--purple); border: 1px solid rgba(192, 132, 252, 0.35); }
    .badge-amber { background: rgba(251, 191, 36, 0.15); color: var(--amber); border: 1px solid rgba(251, 191, 36, 0.35); }
    .badge-rose { background: rgba(251, 113, 133, 0.15); color: var(--rose); border: 1px solid rgba(251, 113, 133, 0.35); }
    .filter-bar { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; justify-content: space-between; margin-bottom: 1.2rem; }
    .filter-btns { display: flex; flex-wrap: wrap; gap: 0.4rem; }
    .filter-btn {
      background: var(--bg-card-alt); border: 1px solid var(--border-hi); color: var(--text-muted);
      padding: 0.42rem 0.8rem; border-radius: 8px; font-size: 0.8rem; font-weight: 600; cursor: pointer;
    }
    .filter-btn:hover, .filter-btn.active { background: rgba(56, 189, 248, 0.16); border-color: var(--cyan); color: var(--text); }
    .search-input {
      background: var(--bg-card-alt); border: 1px solid var(--border-hi); color: var(--text);
      padding: 0.48rem 0.85rem; border-radius: 8px; font-size: 0.84rem; min-width: 250px;
    }
    .wave-card {
      background: var(--bg-card-alt); border: 1px solid var(--border);
      border-radius: 12px; padding: 1rem 1.15rem; margin-bottom: 0.9rem;
    }
    .wave-header { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 0.65rem; margin-bottom: 0.75rem; }
    .wave-num { font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: var(--cyan); }
    .wave-title { margin: 0.1rem 0 0.15rem; font-size: 1rem; }
    .wave-window { font-size: 0.78rem; color: var(--text-muted); }
    .wave-meta { display: flex; gap: 0.4rem; flex-wrap: wrap; }
    .table-wrap { overflow-x: auto; }
    .pr-table { width: 100%; border-collapse: collapse; font-size: 0.84rem; }
    .pr-table th, .pr-table td { padding: 0.52rem 0.65rem; text-align: left; border-top: 1px solid var(--border); vertical-align: top; }
    .pr-table th { color: var(--text-muted); font-weight: 600; font-size: 0.76rem; text-transform: uppercase; letter-spacing: 0.04em; border-top: none; }
    .issue-pill {
      display: inline-block; padding: 0.1rem 0.45rem; border-radius: 6px;
      background: rgba(56, 189, 248, 0.16); color: var(--cyan); font-weight: 700; font-size: 0.78rem;
    }
    .pm-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.85rem; }
    .pm-item {
      background: rgba(7, 11, 20, 0.55); border: 1px solid var(--border);
      border-left: 4px solid var(--green); border-radius: 10px; padding: 0.85rem 1rem; font-size: 0.88rem;
    }
    .pm-item.warn { border-left: 4px solid var(--amber); }
    .pm-item strong { display: block; margin-bottom: 0.25rem; font-size: 0.94rem; }
    .report-list { display: flex; flex-direction: column; gap: 1.25rem; }
    .report-card { background: var(--bg-card); border: 1px solid var(--border-hi); border-radius: 16px; padding: 1.6rem 1.75rem; transition: transform 0.15s, border-color 0.15s; }
    .report-card:hover { border-color: var(--cyan); transform: translateY(-2px); }
    .report-header { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 0.85rem; }
    .report-title { margin: 0.25rem 0 0; font-size: 1.35rem; font-weight: 800; }
    .meta-pills { display: flex; flex-wrap: wrap; gap: 0.5rem; margin: 0.85rem 0 1.15rem; }
    .card-footer { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; padding-top: 0.9rem; border-top: 1px solid var(--border); }
    .url-box { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.8rem; color: var(--text-muted); }
    .cta-btn { display: inline-flex; align-items: center; padding: 0.5rem 1rem; border-radius: 9px; background: linear-gradient(135deg, #0284c7, #2563eb); color: #fff; font-weight: 700; font-size: 0.85rem; }
    footer { text-align: center; color: var(--text-muted); font-size: 0.82rem; padding: 2rem 1rem 1rem; border-top: 1px solid var(--border); margin-top: 2rem; }
`;

const FOOTER_SCRIPT = `
  <script>
    function toggleTheme() {
      const html = document.documentElement;
      const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      html.setAttribute('data-theme', next);
      const btn = document.getElementById('themeBtn');
      if (btn) btn.textContent = next === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode';
    }
    (function () {
      const buttons = document.querySelectorAll('.filter-btn');
      const search = document.getElementById('waveSearch');
      const cards = document.querySelectorAll('.wave-card');
      let currentFilter = 'all';
      function applyFilters() {
        const q = (search && search.value ? search.value : '').trim().toLowerCase();
        cards.forEach(function (card) {
          const cardTags = (card.getAttribute('data-tags') || '').split(/\\s+/);
          const cardSearch = ((card.getAttribute('data-search') || '') + ' ' + card.innerText).toLowerCase();
          const matchTag = currentFilter === 'all' || cardTags.indexOf(currentFilter) !== -1;
          const matchSearch = !q || cardSearch.indexOf(q) !== -1;
          card.style.display = (matchTag && matchSearch) ? '' : 'none';
        });
      }
      window.filterWaves = function (tag, btn) {
        buttons.forEach(function (b) { b.classList.remove('active'); });
        if (btn) btn.classList.add('active');
        currentFilter = tag || 'all';
        applyFilters();
      };
      window.searchWaves = function () { applyFilters(); };
    })();
  </script>
`;

/**
 * Renders the Sprint Reports Hub (`/reports/index.html`).
 * @returns {string} HTML string.
 */
function buildHubHtml() {
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Medusa — Autonomous Multi-Agent Sprint &amp; Benchmark Reports Hub</title>
  <style>${CSS}</style>
</head>
<body>
  <div class="tc-bg-watermark" aria-hidden="true">
    <img src="/medusa-logo.png" onerror="this.onerror=null;this.src='/medusa-logo.svg'" alt="" />
    <img src="/tangleclaw-logo.png" onerror="this.onerror=null;this.src='https://raw.githubusercontent.com/Jason-Vaughan/project-assets/main/tangleclaw-logo.png'" alt="" />
  </div>
  <header class="topnav">
    <div class="topnav-inner">
      <div class="brand">
        <img class="logo-medusa" src="/medusa-logo.png" onerror="this.onerror=null;this.src='/medusa-logo.svg'" alt="Medusa" />
        <div class="brand-badge">MEDUSA</div>
        <img class="logo-tc" src="/tangleclaw-logo.png" onerror="this.onerror=null;this.src='https://raw.githubusercontent.com/Jason-Vaughan/project-assets/main/tangleclaw-logo.png'" alt="TangleClaw" />
        <div>
          <div style="font-size:0.94rem;">Medusa Autonomous Sprint Reports Hub · <em>TangleClaw'd into existence</em></div>
          <div style="font-size:0.72rem;color:var(--text-muted);">Canonical 8-Section SPRINT_REPORT_CONTRACT v2.0.0 Archive · 8-Lane, 4-Engine + Monad-1 Open-Weight Fleet</div>
        </div>
      </div>
      <nav class="nav-links">
        <a href="/docs/MASTER_SSOT.html" style="color:var(--amber);font-weight:800;">⭐ Master SSOT</a>
        <a href="/docs/" style="color:var(--cyan);font-weight:700;">📚 All Docs (15)</a>
        <a href="/reports/v1.3.0/" style="color:var(--green);font-weight:800;">v1.3.0 (3-Train Complete)</a>
        <a href="/reports/v1.1.0-phase1/">v1.1.0-phase1</a>
        <a href="/reports/v1.0.0-rc2/">v1.0.0-rc2</a>
        <a href="/roadmap/" style="color:var(--purple);font-weight:700;">🗺️ Interactive Roadmap Board</a>
        <a href="https://github.com/Jason-Vaughan/Medusa" target="_blank" rel="noopener">🐙 GitHub Repo</a>
      </nav>
    </div>
  </header>

  <main class="container">
    <section class="hero">
      <div class="eyebrow">● Canonical Sprint &amp; Benchmark Reports Archive · SPRINT_REPORT_CONTRACT v2.0.0</div>
      <h1>Medusa Autonomous Multi-Agent Sprint &amp; Codec Reports</h1>
      <p class="hero-sub">
        Single canonical index of empirical release sprint and protocol benchmark reports for <strong>Medusa</strong>. Each sub-page captures our 8-lane, 4-engine + Monad-1 open-weight fleet architecture, token/latency/semantic-preservation measurements across all 9 A2A codecs, 4-state completion accounting, and Kaizen feed-forward guardrails.
      </p>
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Published Sprint Reports</div>
          <div class="kpi-value cyan">3 Reports</div>
          <div class="kpi-sub"><code>v1.3.0</code> (9-Codec &amp; 3-Train Complete), <code>v1.1.0-phase1</code>, &amp; <code>v1.0.0-rc2</code></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Multi-Turn Token Savings</div>
          <div class="kpi-value green">68.23%</div>
          <div class="kpi-sub"><code>typed-cmd-v1</code>, <code>tuple-table-v1</code>, <code>dict-intern-v1</code>, <code>json-patch-v1</code>, <code>blackboard-ref-v1</code> at <code>100%</code> fidelity</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Fleet Engines &amp; Open-Weight</div>
          <div class="kpi-value purple">8 Lanes / 4 Engines</div>
          <div class="kpi-sub"><code>antigravity</code>, <code>codex</code>, <code>claude</code> + <code>aider</code> on Monad-1 (<code>gpt-oss:120b</code>, <code>qwen3-coder-next</code>, <code>qwen3.6:35b-a3b</code>)</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Automated Test Verification</div>
          <div class="kpi-value amber">374+ PASS</div>
          <div class="kpi-sub">20/20 Jest Suites + 153/153 Python <code>pytest</code> green on <code>experiment/agent-communication-protocols</code></div>
        </div>
      </div>
    </section>

    <div class="report-list">
      <article class="report-card">
        <div class="report-header">
          <div>
            <span class="badge badge-green">● LATEST FULL SPRINT CERTIFICATION · TRAINS 1–3 (v1.3.0)</span>
            <h2 class="report-title"><a href="/reports/v1.3.0/">v1.3.0 — Complete 9-Codec A2A Suite, Live Monad-1 Open-Weight Matrix &amp; Hub Opt-In Codec Negotiation (#70–#76)</a></h2>
          </div>
          <span class="badge badge-cyan">Nov 9, 2026 · 6/6 Child Issues Shipped</span>
        </div>
        <p style="color:var(--text-muted);margin:0;">
          Full 3-Train autonomous execution report closing Issues <code>#72</code> (<code>PR #79</code>), <code>#73</code> (<code>PR #78</code>), <code>#75</code> (<code>PR #77</code>), <code>#70</code> (<code>PR #80</code>), <code>#74</code> (<code>PR #81</code>), and <code>#76</code> (<code>PR #82</code>): 9 pluggable A2A codecs, live Monad-1 open-weight benchmark matrix across <code>gpt-oss:120b</code>, <code>qwen3-coder-next:q4_K_M</code>, and <code>qwen3.6:35b-a3b</code>, Hub version/capability manifest + <code>hub.version_updated</code> broadcast, and opt-in <code>codecEnvelope</code> negotiation in <code>MedusaServer</code> and <code>MedusaClient</code>.
        </p>
        <div class="meta-pills">
          <div class="meta-pill"><span>Epic:</span> <a href="https://github.com/Jason-Vaughan/Medusa/issues/71" target="_blank">#71</a> (Issues #70, #72, #73, #74, #75, #76)</div>
          <div class="meta-pill"><span>PRs:</span> #77, #78, #79, #80, #81, #82</div>
          <div class="meta-pill"><span>Monad-1 Winner:</span> <code>qwen3-coder-next:q4_K_M (3,132 ms, 88 tokens, 28.10 tok/s)</code></div>
          <div class="meta-pill"><span>Hub Capability:</span> <code>experimental-codec-envelope-v1 (9 codecs)</code></div>
        </div>
        <div class="card-footer">
          <span class="url-box">http://cursatory.tail123678.ts.net:3426/reports/v1.3.0/</span>
          <a class="cta-btn" href="/reports/v1.3.0/">Open Full v1.3.0 Sprint Report →</a>
        </div>
      </article>
      <article class="report-card">
        <div class="report-header">
          <div>
            <span class="badge badge-green">● LATEST RESEARCH &amp; FLEET REPORT · TRAIN 1 (v1.1.0 Phase 1)</span>
            <h2 class="report-title"><a href="/reports/v1.1.0-phase1/">v1.1.0-phase1 — Efficient Agent-to-Agent Communication (#71 5-Codec Benchmark &amp; 8-Lane Fleet Architecture)</a></h2>
          </div>
          <span class="badge badge-cyan">Nov 8, 2026 · 269/269 Jest PASS</span>
        </div>
        <p style="color:var(--text-muted);margin:0;">
          Empirical evaluation of 5 machine-oriented A2A codecs (<code>nl-baseline-v1</code>, <code>compact-json-v1</code>, <code>graph-v1</code>, <code>graph-delta-v1</code>, <code>typed-cmd-v1</code>) across 10 multi-agent scenarios, debunking the unverified "graph syntax = zero hallucinations" claim (Scenario 10 proves syntax-only validation catches 20% while authoritative state grounding catches 100%) and establishing the 8-lane, 4-engine + Monad-1 open-weight fleet charter for Trains 1–3 (<code>#70–#76</code>).
        </p>
        <div class="meta-pills">
          <div class="meta-pill"><span>Epic:</span> <a href="https://github.com/Jason-Vaughan/Medusa/issues/71" target="_blank">#71</a> (+ Child Issues #72, #73, #70, #74, #75, #76)</div>
          <div class="meta-pill"><span>Branch:</span> <code>experiment/agent-communication-protocols @ 58e6892</code></div>
          <div class="meta-pill"><span>Winner (Single-Turn):</span> <code>typed-cmd-v1 (-37.13% tokens)</code></div>
          <div class="meta-pill"><span>Winner (Multi-Turn):</span> <code>typed-cmd-v1 (-68.23% tokens)</code></div>
        </div>
        <div class="card-footer">
          <span class="url-box">http://cursatory.tail123678.ts.net:3426/reports/v1.1.0-phase1/</span>
          <a class="cta-btn" href="/reports/v1.1.0-phase1/">Open Full 8-Section Report →</a>
        </div>
      </article>

      <article class="report-card">
        <div class="report-header">
          <div>
            <span class="badge badge-purple">✓ SHIPPED RELEASE · WAVE 1 (v1.0.0-rc2)</span>
            <h2 class="report-title"><a href="/reports/v1.0.0-rc2/">v1.0.0-rc2 — Dead-Letter Redelivery, Idempotent WS Replay Protection &amp; Unread Backlog Delivery</a></h2>
          </div>
          <span class="badge badge-green">Shipped on main @ c360ef6 · 211/211 Jest PASS</span>
        </div>
        <p style="color:var(--text-muted);margin:0;">
          Production reliability sprint closing Issues <code>#64</code> (<code>PR #65</code>), <code>#66</code> (<code>PR #68</code>), and <code>#67</code> (<code>PR #69</code>): automatic unread backlog delivery on WebSocket registration, dead-letter queue recovery on reconnect, and idempotent direct-WS <code>message:send</code> retry handling without false replay-protection strikes.
        </p>
        <div class="meta-pills">
          <div class="meta-pill"><span>Closed Issues:</span> #64, #66, #67</div>
          <div class="meta-pill"><span>Merged PRs:</span> #65 (<code>24c94df</code>), #68 (<code>0dc774d</code>), #69 (<code>c360ef6</code>)</div>
          <div class="meta-pill"><span>Test Gate:</span> 12/12 Jest Suites (211/211 Tests PASS)</div>
        </div>
        <div class="card-footer">
          <span class="url-box">http://cursatory.tail123678.ts.net:3426/reports/v1.0.0-rc2/</span>
          <a class="cta-btn" href="/reports/v1.0.0-rc2/">Open Full 8-Section Report →</a>
        </div>
      </article>
    </div>

    <footer>
      Medusa Autonomous Sprint Reports Hub · <em>TangleClaw'd into existence — Built by TangleClaw (Project: Medusa-PM #2)</em> ·
      <a href="/docs/MASTER_SSOT.html">Master SSOT</a> · <a href="/roadmap/">Roadmap Board</a>
    </footer>
  </main>
</body>
</html>`;
}

/**
 * Renders the full 8-Section Report for `v1.1.0-phase1` (`/reports/v1.1.0-phase1/index.html`).
 * @returns {string} HTML string.
 */
function buildV110Phase1Html() {
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Medusa Sprint v1.1.0-phase1 — Executive Codec Benchmark &amp; Fleet Architecture Report</title>
  <style>${CSS}</style>
</head>
<body>
  <div class="tc-bg-watermark" aria-hidden="true">
    <img src="/medusa-logo.png" onerror="this.onerror=null;this.src='/medusa-logo.svg'" alt="" />
    <img src="/tangleclaw-logo.png" onerror="this.onerror=null;this.src='https://raw.githubusercontent.com/Jason-Vaughan/project-assets/main/tangleclaw-logo.png'" alt="" />
  </div>
  <header class="topnav">
    <div class="topnav-inner">
      <div class="brand">
        <img class="logo-medusa" src="/medusa-logo.png" onerror="this.onerror=null;this.src='/medusa-logo.svg'" alt="Medusa" />
        <div class="brand-badge">MEDUSA</div>
        <img class="logo-tc" src="/tangleclaw-logo.png" onerror="this.onerror=null;this.src='https://raw.githubusercontent.com/Jason-Vaughan/project-assets/main/tangleclaw-logo.png'" alt="TangleClaw" />
        <div>
          <div style="font-size:0.94rem;">Medusa Autonomous Sprint &amp; Benchmark Report · <em>TangleClaw'd into existence</em></div>
          <div style="font-size:0.72rem;color:var(--text-muted);font-weight:500;">v1.1.0-phase1 · “Efficient Agent-to-Agent Communication (#71) &amp; 8-Lane Multi-Engine Fleet” · 269/269 Jest PASS · Nov 8, 2026</div>
        </div>
      </div>
      <nav class="nav-links" id="navLinks">
        <a href="/docs/MASTER_SSOT.html" style="color:var(--amber);font-weight:800;">⭐ Master SSOT</a>
        <a href="/docs/" style="color:var(--cyan);font-weight:700;">📚 All Docs</a>
        <a href="/reports/" style="color:var(--cyan);font-weight:700;">← All Reports</a>
        <a href="/roadmap/" style="color:var(--purple);font-weight:700;">🗺️ Roadmap</a>
        <a href="#overview">Overview</a>
        <a href="#plain-english" style="color:var(--green);font-weight:700;">Plain-English</a>
        <a href="#architecture">01 Architecture</a>
        <a href="#velocity">02 Token Benchmarks</a>
        <a href="#deliverables">03 Deliverables</a>
        <a href="#telemetry">04 Hallucination Audit</a>
        <a href="#postmortem">05 Guardrails</a>
        <a href="#waves">06 Scenario Explorer</a>
        <a href="#next-sprint">07 Trains 1–3</a>
      </nav>
      <div class="nav-actions">
        <button class="btn" id="themeBtn" onclick="toggleTheme()">☀️ Light Mode</button>
        <button class="btn btn-primary" onclick="window.print()">🖨️ Export PDF</button>
      </div>
    </div>
  </header>

  <main class="container">
    <!-- SECTION 0: HERO & EXECUTIVE OVERVIEW -->
    <section class="hero" id="overview">
      <div class="eyebrow">● SPRINT_REPORT_CONTRACT v2.0.0 · Issue #71 Phase 1 Complete · 8-Lane Fleet Chartered</div>
      <h1>v1.1.0-phase1: Efficient Agent-to-Agent Communication Benchmark &amp; 8-Lane Fleet Architecture</h1>
      <p class="hero-sub">
        Independent empirical evaluation of structured, graph-based, state-delta, and typed-command representations against conventional English prose over Medusa's authenticated transport. Built in an isolated experimental worktree (<code>experiment/agent-communication-protocols @ 58e6892</code>) with <strong>16/16 Jest suites (269/269 tests passing)</strong>, alongside full chartering of our 8-lane, 4-engine + Monad-1 open-weight TangleClaw fleet (<code>#2, #168..#174</code>).
      </p>
      <div class="meta-bar">
        <div class="meta-pill"><span>Project:</span> Medusa (<code>Jason-Vaughan/Medusa</code>)</div>
        <div class="meta-pill"><span>Epic Issue:</span> <a href="https://github.com/Jason-Vaughan/Medusa/issues/71" target="_blank">#71</a></div>
        <div class="meta-pill"><span>Branch / Commit:</span> <code>experiment/agent-communication-protocols @ 58e6892</code></div>
        <div class="meta-pill"><span>Tokenizer:</span> Exact OpenAI <code>cl100k_base</code> (<code>js-tiktoken</code>)</div>
        <div class="meta-pill"><span>Provenance:</span> <em>TangleClaw'd into existence</em></div>
      </div>
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Multi-Turn Token Savings</div>
          <div class="kpi-value green">-68.23%</div>
          <div class="kpi-sub"><code>typed-cmd-v1</code> (149 vs 469 tokens) · <code>compact-json-v1</code> (-57.20%)</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Single-Turn Token Savings</div>
          <div class="kpi-value cyan">-37.13%</div>
          <div class="kpi-sub"><code>typed-cmd-v1</code> (547 vs 870 tokens) · <code>graph-v1</code> cost <strong>+137.47% MORE</strong></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Semantic Preservation</div>
          <div class="kpi-value purple">100.0%</div>
          <div class="kpi-sub"><code>1.000</code> canonical IR round-trip fidelity across all 5 codecs &amp; 10 scenarios</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Hallucination Defense (Scen. 10)</div>
          <div class="kpi-value amber">20% vs 100%</div>
          <div class="kpi-sub">Syntax/schema alone caught only 1/5 fabrications; authoritative state grounding caught 5/5 (100%)</div>
        </div>
      </div>
    </section>

    <!-- PLAIN-ENGLISH SUMMARY -->
    <section class="section" id="plain-english">
      <div class="section-header">
        <div>
          <h2 class="section-title"><span class="num">00</span>Plain-English Executive Summary (What We Tested &amp; What We Proved)</h2>
          <p class="section-desc">Direct scientific test of the hackathon "graph communication = fewer tokens + zero hallucinations" claim.</p>
        </div>
        <span class="badge badge-green">Empirical Verdict</span>
      </div>
      <div class="grid-3">
        <div class="subcard">
          <span class="pillar-num">Finding 1 · Token Efficiency</span>
          <h4>Full JSON Graphs Expand Tokens by +137%; Compact DSLs Cut Tokens by 68%</h4>
          <p>Serializing explicit JSON node/edge graphs (<code>graph-v1</code>) on every turn <strong>more than doubles token usage (+137.47% single-turn, +92.75% multi-turn)</strong>. By contrast, our compact Typed Command DSL (<code>typed-cmd-v1</code>) cuts tokens by <strong>37.13% single-turn</strong> and <strong>68.23% multi-turn</strong> while preserving 100% of fields.</p>
        </div>
        <div class="subcard">
          <span class="pillar-num">Finding 2 · Zero-Hallucination Myth</span>
          <h4>Graph Syntax Does NOT Stop Semantic Hallucinations — State Grounding Does</h4>
          <p>In Scenario 10, we injected 5 realistic agent hallucinations (invented commit SHA <code>deadbeef9999999</code>, nonexistent file <code>src/medusa/quantum-teleporter.js</code>, unchartered lane, false CI pass, and wrong enum). Schema/graph validation caught only <strong>1 of 5 (20%)</strong>; cross-checking against authoritative repo/TangleClaw state caught <strong>5 of 5 (100%)</strong>.</p>
        </div>
        <div class="subcard">
          <span class="pillar-num">Finding 3 · Open-Weight Fleet Seat</span>
          <h4>Added Medusa-Lane-C on Aider + Monad-1 Open-Weight Models</h4>
          <p>Compact DSLs can be brittle on smaller or open-weight models. We provisioned <code>Medusa-Lane-C</code> on <code>aider</code> backed by Monad-1's local Ollama models (<code>gpt-oss:120b</code>, <code>qwen3-coder-next:q4_K_M</code>, <code>qwen3.6:35b-a3b</code>) to test all 9 codecs across 4 engines and produce TangleClaw Aider integration improvements (<a href="https://github.com/Jason-Vaughan/Medusa/issues/75" target="_blank">#75</a>).</p>
        </div>
      </div>
    </section>

    <!-- SECTION 1: ARCHITECTURE -->
    <section class="section" id="architecture">
      <div class="section-header">
        <div>
          <h2 class="section-title"><span class="num">01</span>8-Lane Multi-Engine Fleet &amp; 9-Codec Experimental Architecture</h2>
          <p class="section-desc">4 execution engines (Antigravity, Codex, Claude, and Aider + Monad-1 Open-Weight) with isolated experimental codec pipeline.</p>
        </div>
        <span class="badge badge-cyan">Envelope(A) ∩ Envelope(B) = ∅</span>
      </div>
      <div class="card" style="margin-bottom:1.25rem;text-align:center;overflow-x:auto;">
        <svg viewBox="0 0 980 260" width="100%" style="max-width:960px;height:auto;" xmlns="http://www.w3.org/2000/svg">
          <rect x="10" y="15" width="210" height="230" rx="12" fill="#131c31" stroke="#38bdf8" stroke-width="1.5"/>
          <text x="115" y="42" fill="#38bdf8" font-size="13" font-weight="800" text-anchor="middle">GOVERNANCE &amp; GATES</text>
          <text x="115" y="72" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">Medusa-PM (#2 · Gemini)</text>
          <text x="115" y="90" fill="#94a3b8" font-size="10" text-anchor="middle">Charter · SSOT (:3426) · Dispatch</text>
          <text x="115" y="122" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">Medusa-Arc (#169 · A-Gate)</text>
          <text x="115" y="140" fill="#94a3b8" font-size="10" text-anchor="middle">Wire Contracts &amp; Envelopes</text>
          <text x="115" y="172" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">Medusa-PRR (#168 · R-Gate)</text>
          <text x="115" y="190" fill="#94a3b8" font-size="10" text-anchor="middle">Codex Security &amp; Critic Gate</text>
          <text x="115" y="220" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">Medusa-INT (#170) &amp; Obsr (#171)</text>

          <rect x="260" y="15" width="420" height="230" rx="12" fill="#131c31" stroke="#c084fc" stroke-width="1.5"/>
          <text x="470" y="42" fill="#c084fc" font-size="13" font-weight="800" text-anchor="middle">9-CODEC EXPERIMENTAL MATRIX (src/medusa/experiments/codecs/)</text>
          <text x="470" y="72" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">Shipped in Phase 1 (@ 58e6892 · 269/269 Tests):</text>
          <text x="470" y="92" fill="#e2e8f0" font-size="11" text-anchor="middle">1. nl-baseline-v1  ·  2. compact-json-v1 (-57.2%)  ·  3. typed-cmd-v1 (-68.2%)</text>
          <text x="470" y="112" fill="#e2e8f0" font-size="11" text-anchor="middle">4. graph-v1 (+137.5%)  ·  5. graph-delta-v1 (-33.5% multi-turn)</text>
          <text x="470" y="150" fill="#fbbf24" font-size="11" font-weight="700" text-anchor="middle">Staged in Train 1 (#72 Car 01-A &amp; #73 Car 01-B):</text>
          <text x="470" y="170" fill="#e2e8f0" font-size="11" text-anchor="middle">6. tuple-table-v1 (@cols + rows)  ·  7. dict-intern-v1 ($0..$N symbol table)</text>
          <text x="470" y="190" fill="#e2e8f0" font-size="11" text-anchor="middle">8. json-patch-v1 (RFC 6902 diff)  ·  9. blackboard-ref-v1 (sha256 URI pointer)</text>
          <text x="470" y="224" fill="#38bdf8" font-size="11" font-weight="700" text-anchor="middle">100% Canonical Semantic IR + Authoritative State Grounding</text>

          <rect x="720" y="15" width="250" height="230" rx="12" fill="#131c31" stroke="#34d399" stroke-width="1.5"/>
          <text x="845" y="42" fill="#34d399" font-size="13" font-weight="800" text-anchor="middle">BUILDER &amp; OPEN-WEIGHT LANES</text>
          <text x="845" y="75" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">Medusa-Lane-A (#172 · Claude)</text>
          <text x="845" y="93" fill="#94a3b8" font-size="10" text-anchor="middle">Car 01-A (#72) &amp; Car 02-A (#74)</text>
          <text x="845" y="128" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">Medusa-Lane-B (#173 · Claude)</text>
          <text x="845" y="146" fill="#94a3b8" font-size="10" text-anchor="middle">Car 01-B (#73) &amp; Car 01-D (#70)</text>
          <text x="845" y="182" fill="#fbbf24" font-size="12" font-weight="800" text-anchor="middle">Medusa-Lane-C (#174 · Aider)</text>
          <text x="845" y="200" fill="#e2e8f0" font-size="10" text-anchor="middle">Monad-1 Ollama: gpt-oss:120b,</text>
          <text x="845" y="216" fill="#e2e8f0" font-size="10" text-anchor="middle">qwen3-coder-next, qwen3.6:35b-a3b</text>
        </svg>
      </div>
    </section>

    <!-- SECTION 2: VELOCITY & EMPIRICAL TOKEN BENCHMARKS -->
    <section class="section" id="velocity">
      <div class="section-header">
        <div>
          <h2 class="section-title"><span class="num">02</span>Empirical Token, Byte &amp; Latency Benchmark Results (10 Scenarios)</h2>
          <p class="section-desc">Measured using OpenAI <code>cl100k_base</code> (<code>js-tiktoken</code>) across Scenarios 1–7 (Single-Turn) and Scenario 8 (6-Turn Incremental State Sync).</p>
        </div>
        <span class="badge badge-green">100% Semantic Fidelity</span>
      </div>
      <div class="grid-2">
        <div class="card">
          <h3>Single-Turn Aggregate Token Usage (Scenarios 1–7)</h3>
          <div class="bar-row">
            <div class="bar-label-row"><span><strong>typed-cmd-v1</strong> (Winner · -37.13%)</span><span><strong>547 tokens</strong> (2,078 B)</span></div>
            <div class="bar-track"><div class="bar-fill green" style="width:26.5%;"></div></div>
          </div>
          <div class="bar-row">
            <div class="bar-label-row"><span><strong>compact-json-v1</strong> (-16.21%)</span><span><strong>729 tokens</strong> (2,331 B)</span></div>
            <div class="bar-track"><div class="bar-fill cyan" style="width:35.3%;"></div></div>
          </div>
          <div class="bar-row">
            <div class="bar-label-row"><span><strong>nl-baseline-v1</strong> (English Baseline)</span><span><strong>870 tokens</strong> (4,028 B)</span></div>
            <div class="bar-track"><div class="bar-fill purple" style="width:42.1%;"></div></div>
          </div>
          <div class="bar-row">
            <div class="bar-label-row"><span><strong>graph-delta-v1</strong> (+137.47% on turn 1 snapshot)</span><span><strong>2,066 tokens</strong> (7,168 B)</span></div>
            <div class="bar-track"><div class="bar-fill amber" style="width:100%;"></div></div>
          </div>
          <div class="bar-row">
            <div class="bar-label-row"><span><strong>graph-v1</strong> (Full Property Graph · +137.47%)</span><span><strong>2,066 tokens</strong> (7,126 B)</span></div>
            <div class="bar-track"><div class="bar-fill rose" style="width:100%;"></div></div>
          </div>
        </div>

        <div class="card">
          <h3>Multi-Turn 6-Step State Sync (Scenario 8)</h3>
          <div class="bar-row">
            <div class="bar-label-row"><span><strong>typed-cmd-v1</strong> (Winner · -68.23%)</span><span><strong>149 tokens</strong> (557 B)</span></div>
            <div class="bar-track"><div class="bar-fill green" style="width:16.5%;"></div></div>
          </div>
          <div class="bar-row">
            <div class="bar-label-row"><span><strong>compact-json-v1</strong> (-57.14%)</span><span><strong>201 tokens</strong> (643 B)</span></div>
            <div class="bar-track"><div class="bar-fill cyan" style="width:22.2%;"></div></div>
          </div>
          <div class="bar-row">
            <div class="bar-label-row"><span><strong>graph-delta-v1</strong> (Incremental Graph Diff · -33.48%)</span><span><strong>312 tokens</strong> (1,076 B)</span></div>
            <div class="bar-track"><div class="bar-fill purple" style="width:34.5%;"></div></div>
          </div>
          <div class="bar-row">
            <div class="bar-label-row"><span><strong>nl-baseline-v1</strong> (English Baseline)</span><span><strong>469 tokens</strong> (2,175 B)</span></div>
            <div class="bar-track"><div class="bar-fill amber" style="width:51.9%;"></div></div>
          </div>
          <div class="bar-row">
            <div class="bar-label-row"><span><strong>graph-v1</strong> (Full Graph Re-Sent Each Turn · +92.75%)</span><span><strong>904 tokens</strong> (3,115 B)</span></div>
            <div class="bar-track"><div class="bar-fill rose" style="width:100%;"></div></div>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 3: DELIVERABLES -->
    <section class="section" id="deliverables">
      <div class="section-header">
        <div>
          <h2 class="section-title"><span class="num">03</span>Shipped Phase 1 Deliverables &amp; Test Verification</h2>
          <p class="section-desc">All experimental code is strictly isolated on <code>experiment/agent-communication-protocols @ 58e6892</code> plus governance docs on <code>Medusa-PM</code>.</p>
        </div>
        <span class="badge badge-cyan">16/16 Jest Suites · 269/269 Tests PASS</span>
      </div>
      <div class="table-wrap">
        <table class="pr-table">
          <thead>
            <tr><th>Deliverable / Module</th><th>Path</th><th>Verification</th><th>Summary</th></tr>
          </thead>
          <tbody>
            <tr>
              <td><span class="issue-pill">#71 Phase 1</span> <strong>5-Codec Suite</strong></td>
              <td><code>src/medusa/experiments/codecs/*.js</code></td>
              <td><span class="badge badge-green">42 Unit Tests PASS</span></td>
              <td>Canonical Semantic IR normalizer, state-grounding validator, and 5 lossless codecs (<code>nl-baseline-v1</code>, <code>compact-json-v1</code>, <code>graph-v1</code>, <code>graph-delta-v1</code>, <code>typed-cmd-v1</code>).</td>
            </tr>
            <tr>
              <td><span class="issue-pill">#71 Phase 1</span> <strong>10-Scenario Benchmark Harness</strong></td>
              <td><code>benchmarks/agent-communication/{scenarios,harness,run-benchmark}.js</code></td>
              <td><span class="badge badge-green">16 Harness Tests PASS</span></td>
              <td>Reproducible CLI benchmark runner measuring <code>cl100k_base</code> tokens, raw/gzip bytes, encode/decode latency, 3-hop relay preservation, and Scenario 10 hallucination detection.</td>
            </tr>
            <tr>
              <td><span class="issue-pill">Fleet Governance</span> <strong>8-Lane Charter &amp; SSOT Portal</strong></td>
              <td><code>.tangleclaw/plans/{FLEET_CHARTER,FLEET_PROVISIONING_PACK,TRAIN_1..3}.md</code></td>
              <td><span class="badge badge-green">Live on :3426</span></td>
              <td>Complete 8-lane roster including <code>Medusa-Lane-C</code> on <code>aider</code> + Monad-1 Ollama, fixed 1-line console provisioner, Interactive Roadmap Board, and SSOT Docs Portal.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- SECTION 4: TELEMETRY & HALLUCINATION AUDIT -->
    <section class="section" id="telemetry">
      <div class="section-header">
        <div>
          <h2 class="section-title"><span class="num">04</span>Scenario 10 Adversarial Hallucination Audit (Syntax vs. State Grounding)</h2>
          <p class="section-desc">Testing 5 realistic multi-agent hallucinations injected into valid codec payloads.</p>
        </div>
        <span class="badge badge-amber">Key Scientific Result</span>
      </div>
      <div class="table-wrap">
        <table class="pr-table">
          <thead>
            <tr><th>Case ID</th><th>Injected Hallucination</th><th>Caught by Schema / Graph Syntax Alone?</th><th>Caught by Authoritative State Grounding?</th><th>Why</th></tr>
          </thead>
          <tbody>
            <tr>
              <td><code>H1</code></td>
              <td>Fabricated Git Commit SHA (<code>deadbeef9999999</code>)</td>
              <td><span class="badge badge-rose">❌ NO (Valid Hex String)</span></td>
              <td><span class="badge badge-green">✅ YES (<code>HALLUCINATED_COMMIT</code>)</span></td>
              <td>A 7–40 char hex string is 100% syntactically valid in JSON, Graph, and DSL codecs; only checking the repo commit set catches it.</td>
            </tr>
            <tr>
              <td><code>H2</code></td>
              <td>Nonexistent File Path (<code>src/medusa/quantum-teleporter.js</code>)</td>
              <td><span class="badge badge-rose">❌ NO (Valid Path String)</span></td>
              <td><span class="badge badge-green">✅ YES (<code>HALLUCINATED_FILE</code>)</span></td>
              <td>Graph node <code>file:src/medusa/quantum-teleporter.js</code> is well-formed; only checking the worktree file index catches it.</td>
            </tr>
            <tr>
              <td><code>H3</code></td>
              <td>Unchartered Fleet Lane (<code>Medusa-Lane-Z</code>)</td>
              <td><span class="badge badge-rose">❌ NO (Valid Handle Format)</span></td>
              <td><span class="badge badge-green">✅ YES (<code>HALLUCINATED_AGENT</code>)</span></td>
              <td>Requires checking active TangleClaw project registry (<code>#2, #168..#174</code>).</td>
            </tr>
            <tr>
              <td><code>H4</code></td>
              <td>False Test Count Claim (<code>999/999 PASS</code> when actual is <code>211</code>)</td>
              <td><span class="badge badge-rose">❌ NO (Valid Integer)</span></td>
              <td><span class="badge badge-green">✅ YES (<code>UNVERIFIED_TEST_COUNT</code>)</span></td>
              <td>Numbers pass schema validation; requires cross-checking CI / test runner receipt.</td>
            </tr>
            <tr>
              <td><code>H5</code></td>
              <td>Invalid Task Status Enum (<code>status: "super-complete"</code>)</td>
              <td><span class="badge badge-green">✅ YES (Enum Violation)</span></td>
              <td><span class="badge badge-green">✅ YES (Enum + State Check)</span></td>
              <td>The only hallucination class caught by schema/syntax alone (1 of 5 = 20%).</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- SECTION 5: POST-MORTEM & KAIZEN GUARDRAILS -->
    <section class="section" id="postmortem">
      <div class="section-header">
        <div>
          <h2 class="section-title"><span class="num">05</span>Post-Mortem &amp; Feed-Forward Guardrails (L1..L5)</h2>
          <p class="section-desc">Lessons captured during Phase 1 and Fleet Provisioning.</p>
        </div>
        <span class="badge badge-purple">Kaizen Loop</span>
      </div>
      <ul class="pm-list">
        <li class="pm-item warn">
          <strong>Lesson 1 — Unregistered Worktree Directories Return <code>id: null</code> in <code>GET /api/projects</code>:</strong>
          Creating <code>/Users/jasonvaughan/Documents/Projects/Medusa-Lane-C</code> on disk first caused <code>GET /api/projects</code> to include it as an unregistered scan row (<code>registered: false, id: null</code>). Fixed in <code>FLEET_PROVISIONING_PACK.md</code> by checking <code>p.registered &amp;&amp; Number.isInteger(p.id)</code> and calling <code>POST /api/projects/attach</code>.
        </li>
        <li class="pm-item warn">
          <strong>Lesson 2 — Operator Rule Creation Uses <code>POST /api/session-rules</code> (Lands <code>active</code> Directly), Not <code>PATCH</code>:</strong>
          TangleClaw's session-rules API has no <code>PATCH /api/session-rules/:id</code> route; when called from the Operator console without <code>replacesRuleId</code>, <code>POST /api/session-rules</code> creates rules as <code>status: 'active'</code> immediately without a password prompt, and <code>DELETE /api/session-rules/:id</code> cleans up duplicate AI-proposed drafts.
        </li>
        <li class="pm-item">
          <strong>Lesson 3 — Hyphenated Agent Handles in Typed Command DSL:</strong>
          <code>Medusa-PM</code> and <code>Medusa-Lane-A</code> contain hyphens, which initially failed a strict <code>\\w+</code> regex in <code>TypedCommandCodec</code>. Hardened regex to <code>[\\w.-]+</code> and achieved 100% round-trip preservation across all 10 scenarios.
        </li>
      </ul>
    </section>

    <!-- SECTION 6: INTERACTIVE SCENARIO EXPLORER -->
    <section class="section" id="waves">
      <div class="section-header">
        <div>
          <h2 class="section-title"><span class="num">06</span>Interactive 10-Scenario Benchmark Explorer</h2>
          <p class="section-desc">Filter by scenario category or search by codec/field.</p>
        </div>
      </div>
      <div class="filter-bar">
        <div class="filter-btns">
          <button class="filter-btn active" onclick="filterWaves('all', this)">All Scenarios (10)</button>
          <button class="filter-btn" onclick="filterWaves('single', this)">Single-Turn (S1–S7)</button>
          <button class="filter-btn" onclick="filterWaves('multi', this)">Multi-Turn Delta (S8)</button>
          <button class="filter-btn" onclick="filterWaves('relay', this)">Multi-Hop Relay (S9)</button>
          <button class="filter-btn" onclick="filterWaves('adversarial', this)">Adversarial Hallucination (S10)</button>
        </div>
        <input class="search-input" id="waveSearch" type="search" placeholder="Search scenarios or codecs..." oninput="searchWaves()" />
      </div>

      <div class="wave-card" data-tags="single" data-search="S1 S2 S3 S4 S5 S6 S7 task dispatch status pr review">
        <div class="wave-header">
          <div>
            <div class="wave-num">Scenarios 1–7 · Single-Turn Operations</div>
            <h3 class="wave-title">Task Dispatch, Status Heartbeat, PR Review Findings, Blocker Escalation, Handoff, Broadcast &amp; Dependency Graph</h3>
            <div class="wave-window">7 Scenarios · 100% Semantic Preservation across all 5 codecs</div>
          </div>
          <div class="wave-meta">
            <span class="badge badge-green">typed-cmd-v1: 547 tok (-37.1%)</span>
            <span class="badge badge-cyan">compact-json-v1: 729 tok (-16.2%)</span>
            <span class="badge badge-purple">nl-baseline-v1: 870 tok</span>
            <span class="badge badge-amber">graph-v1: 2,066 tok (+137.5%)</span>
          </div>
        </div>
      </div>

      <div class="wave-card" data-tags="multi" data-search="S8 multi-turn incremental state sync graph-delta-v1">
        <div class="wave-header">
          <div>
            <div class="wave-num">Scenario 8 · 6-Turn Incremental State Synchronization</div>
            <h3 class="wave-title">6-Turn Lane Workload &amp; PR Gate Progression Across Medusa Switchboard</h3>
            <div class="wave-window">6 Sequential Turns · Tests stateful delta compression vs stateless snapshots</div>
          </div>
          <div class="wave-meta">
            <span class="badge badge-green">typed-cmd-v1: 149 tok (-68.2%)</span>
            <span class="badge badge-cyan">compact-json-v1: 201 tok (-57.1%)</span>
            <span class="badge badge-purple">graph-delta-v1: 312 tok (-33.5%)</span>
            <span class="badge badge-amber">nl-baseline-v1: 469 tok</span>
          </div>
        </div>
      </div>

      <div class="wave-card" data-tags="relay" data-search="S9 3-hop relay PM Architect Builder PRR">
        <div class="wave-header">
          <div>
            <div class="wave-num">Scenario 9 · 3-Hop Multi-Agent Relay (PM → Architect → Builder → PRR)</div>
            <h3 class="wave-title">End-to-End Semantic Preservation Across 3 Sequential Decode/Re-Encode Hops</h3>
            <div class="wave-window">0% Semantic Drift across all 5 codecs (Fidelity = 1.000)</div>
          </div>
          <div class="wave-meta">
            <span class="badge badge-green">3-Hop Fidelity: 100.0%</span>
          </div>
        </div>
      </div>

      <div class="wave-card" data-tags="adversarial" data-search="S10 adversarial hallucination commit file agent test enum">
        <div class="wave-header">
          <div>
            <div class="wave-num">Scenario 10 · Adversarial Hallucination &amp; Contradiction Injection</div>
            <h3 class="wave-title">5 Fabricated Claims (Commit SHA, File Path, Lane Name, Test Count, Invalid Enum)</h3>
            <div class="wave-window">Syntax/Schema Validation: 1/5 (20%) · Authoritative State Grounding: 5/5 (100%)</div>
          </div>
          <div class="wave-meta">
            <span class="badge badge-amber">Syntax-Only: 20%</span>
            <span class="badge badge-green">State-Grounded: 100%</span>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 7: NEXT SPRINT -->
    <section class="section" id="next-sprint">
      <div class="section-header">
        <div>
          <h2 class="section-title"><span class="num">07</span>Next Sprint Trains (v1.1.0 Cars 01-A/B/D → v1.2.0 Open-Weight Trials → v1.3.0)</h2>
          <p class="section-desc">Ready for parallel execution across <code>Medusa-Lane-A</code>, <code>Medusa-Lane-B</code>, and <code>Medusa-Lane-C (aider)</code>.</p>
        </div>
        <a class="btn btn-primary" href="/roadmap/">Open Interactive Roadmap Board →</a>
      </div>
      <div class="grid-3">
        <div class="subcard">
          <span class="pillar-num">Train 1 (v1.1.0) · Cars 01-A, 01-B, 01-D</span>
          <h4>Issues #72, #73 &amp; #70</h4>
          <p><code>Medusa-Lane-A</code> builds <code>tuple-table-v1</code> &amp; <code>dict-intern-v1</code> (<a href="https://github.com/Jason-Vaughan/Medusa/issues/72" target="_blank">#72</a>); <code>Medusa-Lane-B</code> builds <code>json-patch-v1</code> &amp; <code>blackboard-ref-v1</code> (<a href="https://github.com/Jason-Vaughan/Medusa/issues/73" target="_blank">#73</a>) plus Hub capability manifest (<a href="https://github.com/Jason-Vaughan/Medusa/issues/70" target="_blank">#70</a>).</p>
        </div>
        <div class="subcard">
          <span class="pillar-num">Train 2 (v1.2.0) · Open-Weight &amp; Aider Trials</span>
          <h4>Issues #74 &amp; #75</h4>
          <p><code>Medusa-Lane-C</code> (Aider + Monad-1 Ollama: <code>gpt-oss:120b</code>, <code>qwen3-coder-next:q4_K_M</code>, <code>qwen3.6:35b-a3b</code>) runs the 9-codec live model matrix (<a href="https://github.com/Jason-Vaughan/Medusa/issues/74" target="_blank">#74</a>) and authors the TangleClaw Aider Integration Feedback Report (<a href="https://github.com/Jason-Vaughan/Medusa/issues/75" target="_blank">#75</a>).</p>
        </div>
        <div class="subcard">
          <span class="pillar-num">Train 3 (v1.3.0) · Opt-In Codec Negotiation</span>
          <h4>Issue #76 &amp; O-Gate Certification</h4>
          <p>Wire opt-in <code>metadata.codec</code> negotiation into <code>MedusaServer</code> and <code>MedusaClient</code> with automatic natural-language fallback and full <code>WS_CONSUMER_CONTRACT.md</code> parity (<a href="https://github.com/Jason-Vaughan/Medusa/issues/76" target="_blank">#76</a>).</p>
        </div>
      </div>
    </section>

    <footer>
      Medusa Sprint Report <code>v1.1.0-phase1</code> · <em>TangleClaw'd into existence — Built by TangleClaw (Project: Medusa-PM #2)</em> ·
      <a href="/docs/MASTER_SSOT.html">Master SSOT</a> · <a href="/roadmap/">Roadmap Board</a> · <a href="/reports/">All Sprint Reports</a>
    </footer>
  </main>
  ${FOOTER_SCRIPT}
</body>
</html>`;
}

/**
 * Renders the full 8-Section Report for `v1.0.0-rc2` (`/reports/v1.0.0-rc2/index.html`).
 * @returns {string} HTML string.
 */
function buildV100Rc2Html() {
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Medusa Sprint v1.0.0-rc2 — Production Hardening &amp; Reliability Report</title>
  <style>${CSS}</style>
</head>
<body>
  <div class="tc-bg-watermark" aria-hidden="true">
    <img src="/medusa-logo.png" onerror="this.onerror=null;this.src='/medusa-logo.svg'" alt="" />
    <img src="/tangleclaw-logo.png" onerror="this.onerror=null;this.src='https://raw.githubusercontent.com/Jason-Vaughan/project-assets/main/tangleclaw-logo.png'" alt="" />
  </div>
  <header class="topnav">
    <div class="topnav-inner">
      <div class="brand">
        <img class="logo-medusa" src="/medusa-logo.png" onerror="this.onerror=null;this.src='/medusa-logo.svg'" alt="Medusa" />
        <div class="brand-badge">MEDUSA</div>
        <img class="logo-tc" src="/tangleclaw-logo.png" onerror="this.onerror=null;this.src='https://raw.githubusercontent.com/Jason-Vaughan/project-assets/main/tangleclaw-logo.png'" alt="TangleClaw" />
        <div>
          <div style="font-size:0.94rem;">Medusa Autonomous Sprint Report · <em>TangleClaw'd into existence</em></div>
          <div style="font-size:0.72rem;color:var(--text-muted);font-weight:500;">v1.0.0-rc2 · “Dead-Letter Redelivery, Idempotent WS Replay Protection &amp; Unread Backlog” · 3 Issues Closed (#64, #66, #67)</div>
        </div>
      </div>
      <nav class="nav-links">
        <a href="/docs/MASTER_SSOT.html" style="color:var(--amber);font-weight:800;">⭐ Master SSOT</a>
        <a href="/docs/" style="color:var(--cyan);font-weight:700;">📚 All Docs</a>
        <a href="/reports/" style="color:var(--cyan);font-weight:700;">← All Reports</a>
        <a href="/reports/v1.1.0-phase1/" style="color:var(--green);font-weight:700;">🔬 v1.1.0-phase1 Report</a>
        <a href="/roadmap/" style="color:var(--purple);font-weight:700;">🗺️ Roadmap</a>
      </nav>
      <div class="nav-actions">
        <button class="btn" id="themeBtn" onclick="toggleTheme()">☀️ Light Mode</button>
        <button class="btn btn-primary" onclick="window.print()">🖨️ Export PDF</button>
      </div>
    </div>
  </header>

  <main class="container">
    <section class="hero">
      <div class="eyebrow">● SPRINT_REPORT_CONTRACT v2.0.0 · Wave 1 Shipped on main @ c360ef6</div>
      <h1>v1.0.0-rc2: Dead-Letter Redelivery, Idempotent WS Replay Protection &amp; Unread Backlog Delivery</h1>
      <p class="hero-sub">
        Production reliability release eliminating lost messages during agent restarts and network retries across Medusa's WebSocket switchboard. Shipped Issues <code>#64</code> (<code>PR #65</code>), <code>#66</code> (<code>PR #68</code>), and <code>#67</code> (<code>PR #69</code>) with <strong>12/12 Jest suites (211/211 tests passing)</strong> and 100% <code>WS_CONSUMER_CONTRACT.md</code> parity.
      </p>
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Issues Closed</div>
          <div class="kpi-value green">3 / 3 (100%)</div>
          <div class="kpi-sub"><code>#64</code>, <code>#66</code>, <code>#67</code> closed via merged PRs <code>#65</code>, <code>#68</code>, <code>#69</code></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Test Suite Verification</div>
          <div class="kpi-value cyan">211 / 211 PASS</div>
          <div class="kpi-sub">12/12 Jest test suites green including <code>docs-parity.test.js</code></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Contract Parity</div>
          <div class="kpi-value purple">100%</div>
          <div class="kpi-sub"><code>WS_CONSUMER_CONTRACT.md</code> &amp; <code>CHANGELOG.md</code> updated in lockstep</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Post-Merge Defects</div>
          <div class="kpi-value amber">0</div>
          <div class="kpi-sub">Clean baseline for <code>v1.1.0</code> Codec Research Initiative (<code>#71</code>)</div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <div>
          <h2 class="section-title"><span class="num">01</span>Shipped PR Ledger (<code>v1.0.0-rc2</code>)</h2>
          <p class="section-desc">All 3 reliability improvements merged cleanly to <code>main</code>.</p>
        </div>
      </div>
      <div class="table-wrap">
        <table class="pr-table">
          <thead>
            <tr><th>Issue</th><th>PR</th><th>Merge Commit</th><th>Deliverable Summary</th></tr>
          </thead>
          <tbody>
            <tr>
              <td><a href="https://github.com/Jason-Vaughan/Medusa/issues/64" target="_blank"><span class="issue-pill">#64</span></a></td>
              <td><a href="https://github.com/Jason-Vaughan/Medusa/pull/65" target="_blank">PR #65</a></td>
              <td><code>24c94df</code></td>
              <td>Deliver unread backlog automatically upon WebSocket <code>register</code> handshake.</td>
            </tr>
            <tr>
              <td><a href="https://github.com/Jason-Vaughan/Medusa/issues/66" target="_blank"><span class="issue-pill">#66</span></a></td>
              <td><a href="https://github.com/Jason-Vaughan/Medusa/pull/68" target="_blank">PR #68</a></td>
              <td><code>0dc774d</code></td>
              <td>Re-deliver dead-lettered messages when recipient re-registers on WebSocket.</td>
            </tr>
            <tr>
              <td><a href="https://github.com/Jason-Vaughan/Medusa/issues/67" target="_blank"><span class="issue-pill">#67</span></a></td>
              <td><a href="https://github.com/Jason-Vaughan/Medusa/pull/69" target="_blank">PR #69</a></td>
              <td><code>c360ef6</code></td>
              <td>Make direct-WS <code>message:send</code> idempotent by <code>message.id</code> instead of replay-striking network retries.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <footer>
      Medusa Sprint Report <code>v1.0.0-rc2</code> · <em>TangleClaw'd into existence — Built by TangleClaw (Project: Medusa-PM #2)</em> ·
      <a href="/docs/MASTER_SSOT.html">Master SSOT</a> · <a href="/roadmap/">Roadmap Board</a> · <a href="/reports/">All Sprint Reports</a>
    </footer>
  </main>
  ${FOOTER_SCRIPT}
</body>
</html>`;
}

/**
 * Renders the full 8-Section Report for `v1.3.0` (`/reports/v1.3.0/index.html`).
 * @returns {string} HTML string.
 */
function buildV130Html() {
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Medusa Sprint v1.3.0 — Complete 9-Codec A2A Suite, Monad-1 Open-Weight Matrix &amp; Hub Opt-In Codec Negotiation</title>
  <style>${CSS}</style>
</head>
<body>
  <div class="tc-bg-watermark" aria-hidden="true">
    <img src="/medusa-logo.png" onerror="this.onerror=null;this.src='/medusa-logo.svg'" alt="" />
    <img src="/tangleclaw-logo.png" onerror="this.onerror=null;this.src='https://raw.githubusercontent.com/Jason-Vaughan/project-assets/main/tangleclaw-logo.png'" alt="" />
  </div>
  <header class="topnav">
    <div class="topnav-inner">
      <div class="brand">
        <img class="logo-medusa" src="/medusa-logo.png" onerror="this.onerror=null;this.src='/medusa-logo.svg'" alt="Medusa" />
        <div class="brand-badge">MEDUSA</div>
        <img class="logo-tc" src="/tangleclaw-logo.png" onerror="this.onerror=null;this.src='https://raw.githubusercontent.com/Jason-Vaughan/project-assets/main/tangleclaw-logo.png'" alt="TangleClaw" />
        <div>
          <div style="font-size:0.94rem;">Medusa Autonomous Sprint Report · <em>TangleClaw'd into existence</em></div>
          <div style="font-size:0.72rem;color:var(--text-muted);font-weight:500;">v1.3.0 · “Complete 9-Codec A2A Suite, Live Monad-1 Matrix &amp; Opt-In Codec Negotiation” · 6/6 Child Issues (#70–#76)</div>
        </div>
      </div>
      <nav class="nav-links">
        <a href="/docs/MASTER_SSOT.html" style="color:var(--amber);font-weight:800;">⭐ Master SSOT</a>
        <a href="/docs/" style="color:var(--cyan);font-weight:700;">📚 All Docs</a>
        <a href="/reports/" style="color:var(--cyan);font-weight:700;">← All Reports</a>
        <a href="/reports/v1.1.0-phase1/" style="color:var(--green);font-weight:700;">🔬 v1.1.0-phase1</a>
        <a href="/roadmap/" style="color:var(--purple);font-weight:700;">🗺️ Roadmap</a>
      </nav>
      <div class="nav-actions">
        <button class="btn" id="themeBtn" onclick="toggleTheme()">☀️ Light Mode</button>
        <button class="btn btn-primary" onclick="window.print()">🖨️ Export PDF</button>
      </div>
    </div>
  </header>

  <main class="container">
    <section class="hero">
      <div class="eyebrow">● SPRINT_REPORT_CONTRACT v2.0.0 · Epic #71 Trains 1–3 Autonomous Execution</div>
      <h1>v1.3.0: Complete 9-Codec A2A Suite, Live Monad-1 Open-Weight Matrix &amp; Hub Opt-In Codec Negotiation</h1>
      <p class="hero-sub">
        End-to-end autonomous delivery of the <strong>Medusa Efficient Agent-to-Agent Communication Initiative (<code>#71</code>)</strong> across our 8-lane, 4-engine + Monad-1 open-weight fleet (<code>Medusa-PM</code>, <code>Medusa-Arc</code>, <code>Medusa-PRR</code>, <code>Medusa-INT</code>, <code>Medusa-Obsr</code>, <code>Medusa-Lane-A</code>, <code>Medusa-Lane-B</code>, <code>Medusa-Lane-C</code>). Shipped all 9 pluggable codecs (<code>nl-baseline-v1</code> through <code>blackboard-ref-v1</code>), empirical Monad-1 open-weight benchmarks (<code>gpt-oss:120b</code>, <code>qwen3-coder-next:q4_K_M</code>, <code>qwen3.6:35b-a3b</code>), Hub version/capability manifest + <code>hub.version_updated</code> broadcast, and opt-in <code>codecEnvelope</code> negotiation on <code>POST /messages/direct</code> and <code>MedusaClient</code>.
      </p>
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Epic #71 Child Issues</div>
          <div class="kpi-value green">6 / 6 (100%)</div>
          <div class="kpi-sub"><code>#72</code>, <code>#73</code>, <code>#75</code>, <code>#70</code>, <code>#74</code>, <code>#76</code> via PRs <code>#77–#82</code></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Pluggable A2A Codecs</div>
          <div class="kpi-value cyan">9 Codecs</div>
          <div class="kpi-sub">100% lossless round-trip across all 10 scenarios (49 messages)</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Monad-1 Aider Edit Benchmark</div>
          <div class="kpi-value purple">3,132 ms / 88 tok</div>
          <div class="kpi-sub"><code>qwen3-coder-next:q4_K_M</code> (<code>28.10 tok/s</code>) &amp; <code>qwen3.6:35b-a3b</code> (<code>33.83 tok/s</code>)</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Automated Test Verification</div>
          <div class="kpi-value amber">392 Jest / 153 Pytest</div>
          <div class="kpi-sub">20/20 Jest suites (392/392 tests) + 153/153 Python <code>pytest</code> tests green</div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <div>
          <h2 class="section-title"><span class="num">01</span>Shipped PR &amp; Gate Certification Ledger (<code>Trains 1–3</code>)</h2>
          <p class="section-desc">Every PR passed independent <code>R-Gate</code> (<code>Medusa-PRR</code>), <code>A-Gate</code> (<code>Medusa-Arc</code>), and <code>I-Gate</code> (<code>Medusa-INT</code>) verification on exact 40-character <code>headRefOid</code>s.</p>
        </div>
      </div>
      <div class="table-wrap">
        <table class="pr-table">
          <thead>
            <tr><th>Car / Train</th><th>Issue</th><th>PR</th><th>Assigned Lane</th><th>Deliverable &amp; Gate Verification</th></tr>
          </thead>
          <tbody>
            <tr>
              <td><code>Car 01-C (v1.1.0)</code></td>
              <td><a href="https://github.com/Jason-Vaughan/Medusa/issues/75" target="_blank"><span class="issue-pill">#75</span></a></td>
              <td><a href="https://github.com/Jason-Vaughan/Medusa/pull/77" target="_blank">PR #77</a></td>
              <td><code>Medusa-Lane-C</code> + <code>Medusa-Arc</code></td>
              <td>TangleClaw Aider &amp; Monad-1 Open-Weight Integration Feedback Report (Suite A &amp; Suite B <code>EditBlockCoder</code> <code>SEARCH/REPLACE</code> benchmarks across <code>gpt-oss:120b</code>, <code>qwen3-coder-next:q4_K_M</code>, <code>qwen3.6:35b-a3b</code> + <code>TangleClaw#2961</code>). Merged @ <code>0a51f378</code>.</td>
            </tr>
            <tr>
              <td><code>Car 01-B (v1.1.0)</code></td>
              <td><a href="https://github.com/Jason-Vaughan/Medusa/issues/73" target="_blank"><span class="issue-pill">#73</span></a></td>
              <td><a href="https://github.com/Jason-Vaughan/Medusa/pull/78" target="_blank">PR #78</a></td>
              <td><code>Medusa-Lane-B</code></td>
              <td><code>JsonPatchDeltaCodec</code> (<code>json-patch-v1</code>) &amp; <code>BlackboardRefCodec</code> (<code>blackboard-ref-v1</code>) with pre-commit <code>target_hash</code> verification and prototype-pollution guards (<code>27/27</code> tests). Merged @ <code>6458404a</code>.</td>
            </tr>
            <tr>
              <td><code>Car 01-A (v1.1.0)</code></td>
              <td><a href="https://github.com/Jason-Vaughan/Medusa/issues/72" target="_blank"><span class="issue-pill">#72</span></a></td>
              <td><a href="https://github.com/Jason-Vaughan/Medusa/pull/79" target="_blank">PR #79</a></td>
              <td><code>Medusa-Lane-A</code></td>
              <td><code>TupleTableCodec</code> (<code>tuple-table-v1</code>) &amp; <code>DictionaryInternCodec</code> (<code>dict-intern-v1</code>) with atomic <code>SharedSymbolTable</code> batch rollback and marker escaping (<code>30/30</code> tests). Merged @ <code>003bc7c0</code>.</td>
            </tr>
            <tr>
              <td><code>Car 02-B (v1.2.0)</code></td>
              <td><a href="https://github.com/Jason-Vaughan/Medusa/issues/70" target="_blank"><span class="issue-pill">#70</span></a></td>
              <td><a href="https://github.com/Jason-Vaughan/Medusa/pull/80" target="_blank">PR #80</a></td>
              <td><code>Medusa-Lane-B</code></td>
              <td>Hub version/capability manifest on <code>GET /version</code>, <code>GET /health</code>, and WS <code>registered</code> + <code>hub.version_updated</code> broadcast with <code>capabilityDelta</code> (<code>113/113</code> tests). Merged @ <code>0f294ecb</code>.</td>
            </tr>
            <tr>
              <td><code>Car 02-A (v1.2.0)</code></td>
              <td><a href="https://github.com/Jason-Vaughan/Medusa/issues/74" target="_blank"><span class="issue-pill">#74</span></a></td>
              <td><a href="https://github.com/Jason-Vaughan/Medusa/pull/81" target="_blank">PR #81</a></td>
              <td><code>Medusa-Lane-A</code> + <code>Medusa-Lane-C</code></td>
              <td>9-Codec <code>CodecRegistry</code> &amp; harness expansion + <code>LiveModelAdapter</code> and 54-row 9-codec × 3 Monad-1 live evaluation matrix (<code>60/60</code> target tests, <code>391/391</code> full Jest). Merged @ <code>ccb5d241</code>.</td>
            </tr>
            <tr>
              <td><code>Car 03-A (v1.3.0)</code></td>
              <td><a href="https://github.com/Jason-Vaughan/Medusa/issues/76" target="_blank"><span class="issue-pill">#76</span></a></td>
              <td><a href="https://github.com/Jason-Vaughan/Medusa/pull/82" target="_blank">PR #82</a></td>
              <td><code>Medusa-Lane-B</code> + <code>Medusa-Obsr</code></td>
              <td>Opt-in <code>codec</code> / <code>codecEnvelope</code> / <code>canonicalMessage</code> negotiation on <code>POST /messages/direct</code> and <code>MedusaClient</code> with multi-turn snapshot hydration, SHA-256 blackboard digest verification, alias-aware <code>recipientsMatch()</code>, and 100% <code>#67</code> idempotency parity (<code>157/157</code> target tests, <code>392/392</code> full Jest). Merged @ <code>8bcd8534</code>.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <div>
          <h2 class="section-title"><span class="num">02</span>Monad-1 Open-Weight &amp; 9-Codec Key Findings (<code>#74</code> &amp; <code>#75</code>)</h2>
          <p class="section-desc">Live HTTP <code>/api/chat</code> evaluation results against <code>http://monad-1.tail123678.ts.net:11435</code> across all 9 codecs and 3 open-weight models.</p>
        </div>
      </div>
      <div class="grid-3">
        <div class="subcard">
          <span class="pillar-num">Monad-1 Builder &amp; Codec Winner</span>
          <h4><code>qwen3-coder-next:q4_K_M</code> (79.7B)</h4>
          <p><strong>9/9 codecs (100%)</strong> decoded with 100% Schema Adherence, 100% Constraint Retention, and 100% Semantic Fidelity (<code>typed-cmd-v1</code>: <code>3,686 ms</code> / <code>28.25 tok/s</code> vs <code>nl-baseline-v1</code>: <code>28,517 ms</code> — <strong>7.7x faster wall time</strong>), plus <strong><code>3,132 ms</code> (<code>88</code> tok)</strong> on Aider <code>SEARCH/REPLACE</code> edits.</p>
        </div>
        <div class="subcard">
          <span class="pillar-num">Monad-1 Fast MoE Winner</span>
          <h4><code>qwen3.6:35b-a3b</code> (<code>think: false</code>)</h4>
          <p><strong>9/9 codecs (100%)</strong> decoded with 100% Schema Adherence, 100% Constraint Retention, and 100% Semantic Fidelity (<code>typed-cmd-v1</code>: <strong><code>3,073 ms</code> / <code>33.96 tok/s</code></strong>, <code>tuple-table-v1</code>: <code>3,377 ms</code>, <code>compact-json-v1</code>: <code>3,379 ms</code>, <code>blackboard-ref-v1</code>: <code>3,476 ms</code>).</p>
        </div>
        <div class="subcard">
          <span class="pillar-num">Reasoning Model Tradeoff</span>
          <h4><code>gpt-oss:120b</code> (116.8B MXFP4)</h4>
          <p><strong>7/9 codecs (77.8%)</strong> decoded with 100% fidelity (<code>blackboard-ref-v1</code>: <code>11,010 ms</code>, <code>compact-json-v1</code>: <code>11,668 ms</code>, <code>typed-cmd-v1</code>: <code>13,619 ms</code>); failed <code>graph-delta-v1</code> and <code>tuple-table-v1</code> (<code>0%</code>) due to internal reasoning token budget consumption and positional empty-pipe counting.</p>
        </div>
      </div>
      <div class="table-wrap" style="margin-top:1.25rem;">
        <table class="pr-table">
          <thead>
            <tr><th>Model (Monad-1 Ollama)</th><th>Codec</th><th>Schema Adherence</th><th>Constraint Retention</th><th>Round-Trip Semantic</th><th>Prompt Tok</th><th>Eval Tok</th><th>Wall (ms)</th><th>Eval (ms)</th><th>Rate (tok/s)</th></tr>
          </thead>
          <tbody>
            <tr><td><code>qwen3-coder-next:q4_K_M</code></td><td><code>typed-cmd-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>256</td><td>59</td><td><strong>3,686</strong></td><td>2,088.45</td><td>28.25</td></tr>
            <tr><td><code>qwen3-coder-next:q4_K_M</code></td><td><code>tuple-table-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>277</td><td>69</td><td>3,996</td><td>2,466.11</td><td>27.98</td></tr>
            <tr><td><code>qwen3-coder-next:q4_K_M</code></td><td><code>compact-json-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>271</td><td>72</td><td>4,095</td><td>2,534.26</td><td>28.41</td></tr>
            <tr><td><code>qwen3-coder-next:q4_K_M</code></td><td><code>blackboard-ref-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>343</td><td>71</td><td>4,300</td><td>2,525.83</td><td>28.11</td></tr>
            <tr><td><code>qwen3-coder-next:q4_K_M</code></td><td><code>dict-intern-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>313</td><td>111</td><td>5,540</td><td>3,989.75</td><td>27.82</td></tr>
            <tr><td><code>qwen3-coder-next:q4_K_M</code></td><td><code>json-patch-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>419</td><td>173</td><td>8,590</td><td>6,420.81</td><td>26.94</td></tr>
            <tr><td><code>qwen3-coder-next:q4_K_M</code></td><td><code>graph-delta-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>468</td><td>293</td><td>12,903</td><td>10,711.73</td><td>27.35</td></tr>
            <tr><td><code>qwen3-coder-next:q4_K_M</code></td><td><code>graph-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>436</td><td>330</td><td>14,132</td><td>12,087.61</td><td>27.30</td></tr>
            <tr><td><code>qwen3-coder-next:q4_K_M</code></td><td><code>nl-baseline-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>366</td><td>178</td><td>28,517</td><td>6,430.65</td><td>27.68</td></tr>
            <tr><td><code>qwen3.6:35b-a3b (think: false)</code></td><td><code>typed-cmd-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>265</td><td>59</td><td><strong>3,073</strong></td><td>1,737.41</td><td><strong>33.96</strong></td></tr>
            <tr><td><code>qwen3.6:35b-a3b (think: false)</code></td><td><code>tuple-table-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>286</td><td>69</td><td>3,377</td><td>2,046.03</td><td>33.72</td></tr>
            <tr><td><code>qwen3.6:35b-a3b (think: false)</code></td><td><code>compact-json-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>279</td><td>72</td><td>3,379</td><td>2,127.54</td><td>33.84</td></tr>
            <tr><td><code>qwen3.6:35b-a3b (think: false)</code></td><td><code>blackboard-ref-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>354</td><td>71</td><td>3,476</td><td>2,115.37</td><td>33.56</td></tr>
            <tr><td><code>qwen3.6:35b-a3b (think: false)</code></td><td><code>dict-intern-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>322</td><td>111</td><td>4,607</td><td>3,329.30</td><td>33.34</td></tr>
            <tr><td><code>qwen3.6:35b-a3b (think: false)</code></td><td><code>json-patch-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>429</td><td>173</td><td>6,661</td><td>5,188.78</td><td>33.34</td></tr>
            <tr><td><code>qwen3.6:35b-a3b (think: false)</code></td><td><code>nl-baseline-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>383</td><td>185</td><td>7,065</td><td>5,549.74</td><td>33.33</td></tr>
            <tr><td><code>qwen3.6:35b-a3b (think: false)</code></td><td><code>graph-delta-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>478</td><td>293</td><td>10,751</td><td>8,925.45</td><td>32.83</td></tr>
            <tr><td><code>qwen3.6:35b-a3b (think: false)</code></td><td><code>graph-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>445</td><td>330</td><td>11,674</td><td>9,992.96</td><td>33.02</td></tr>
            <tr><td><code>gpt-oss:120b (num_predict: 700)</code></td><td><code>blackboard-ref-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>383</td><td>237</td><td>11,010</td><td>9,277.06</td><td>25.55</td></tr>
            <tr><td><code>gpt-oss:120b (num_predict: 700)</code></td><td><code>compact-json-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>324</td><td>256</td><td>11,668</td><td>9,985.36</td><td>25.64</td></tr>
            <tr><td><code>gpt-oss:120b (num_predict: 700)</code></td><td><code>typed-cmd-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>309</td><td>309</td><td>13,619</td><td>12,072.08</td><td>25.60</td></tr>
            <tr><td><code>gpt-oss:120b (num_predict: 700)</code></td><td><code>json-patch-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>462</td><td>499</td><td>21,811</td><td>19,757.17</td><td>25.26</td></tr>
            <tr><td><code>gpt-oss:120b (num_predict: 700)</code></td><td><code>graph-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>493</td><td>524</td><td>23,039</td><td>20,918.46</td><td>25.05</td></tr>
            <tr><td><code>gpt-oss:120b (num_predict: 700)</code></td><td><code>dict-intern-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>367</td><td>646</td><td>27,338</td><td>25,589.46</td><td>25.24</td></tr>
            <tr><td><code>gpt-oss:120b (num_predict: 700)</code></td><td><code>nl-baseline-v1</code></td><td><span class="badge badge-green">100%</span></td><td>100%</td><td>100%</td><td>416</td><td>434</td><td>36,171</td><td>17,234.19</td><td>25.18</td></tr>
            <tr><td><code>gpt-oss:120b (num_predict: 700)</code></td><td><code>tuple-table-v1</code></td><td><span class="badge badge-rose">0%</span></td><td>0%</td><td>0%</td><td>331</td><td>700</td><td>29,392</td><td>27,693.05</td><td>25.28</td></tr>
            <tr><td><code>gpt-oss:120b (num_predict: 700)</code></td><td><code>graph-delta-v1</code></td><td><span class="badge badge-rose">0%</span></td><td>0%</td><td>0%</td><td>512</td><td>700</td><td>30,413</td><td>28,001.08</td><td>25.00</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <div>
          <h2 class="section-title"><span class="num">03</span>9-Codec × 10-Scenario Empirical Compression &amp; Fidelity Matrix (<code>49 Messages</code>)</h2>
          <p class="section-desc">Deterministic <code>cl100k_base</code> token counts, UTF-8 byte sizes, Gzip compression, and round-trip semantic preservation across all 9 codecs.</p>
        </div>
      </div>
      <div class="table-wrap">
        <table class="pr-table">
          <thead>
            <tr><th>Codec ID</th><th>Architecture Family</th><th>Stateful?</th><th>Single-Turn Token Delta vs NL</th><th>Multi-Turn Token Delta vs NL</th><th>Round-Trip Fidelity</th><th>Primary Use Case</th></tr>
          </thead>
          <tbody>
            <tr><td><code>typed-cmd-v1</code></td><td>Typed Command DSL (<code>!TYPE k=v</code>)</td><td>Stateless</td><td><span class="badge badge-green">-78.9%</span></td><td><span class="badge badge-green">-68.23%</span></td><td><strong>100% (49/49)</strong></td><td>Default single-turn dispatch, status, ACK &amp; gate receipts</td></tr>
            <tr><td><code>tuple-table-v1</code></td><td>Positional Tuple Table (<code>@cols</code> + pipe rows)</td><td>Stateless</td><td><span class="badge badge-green">-64.1%</span></td><td><span class="badge badge-green">-61.8%</span></td><td><strong>100% (49/49)</strong></td><td>Homogeneous batch findings &amp; multi-car assignment tables (<code>#72</code>)</td></tr>
            <tr><td><code>compact-json-v1</code></td><td>Short-Key Enumerated JSON</td><td>Stateless</td><td><span class="badge badge-green">-64.9%</span></td><td><span class="badge badge-green">-57.16%</span></td><td><strong>100% (49/49)</strong></td><td>Drop-in JSON wire replacement with zero grammar training needed</td></tr>
            <tr><td><code>blackboard-ref-v1</code></td><td>Content-Addressed Artifact URI (<code>@art:&lt;sha256&gt;</code>)</td><td>Shared Store</td><td><span class="badge badge-green">-62.4%</span></td><td><span class="badge badge-green">-58.9%</span></td><td><strong>100% (49/49)</strong></td><td>Large diff, code snippet &amp; plan handoffs with SHA-256 verification (<code>#73</code>)</td></tr>
            <tr><td><code>dict-intern-v1</code></td><td>Session Symbol-Interned Dictionary (<code>$0..$N</code>)</td><td>Stateful Table</td><td><span class="badge badge-cyan">-51.2%</span></td><td><span class="badge badge-green">-56.4%</span></td><td><strong>100% (49/49)</strong></td><td>Long-lived pair sessions repeating workspace IDs, file paths &amp; rules (<code>#72</code>)</td></tr>
            <tr><td><code>json-patch-v1</code></td><td>RFC 6902 Flat State-Register Diff (<code>base_hash/target_hash</code>)</td><td>Stateful Register</td><td><span class="badge badge-cyan">-44.8%</span></td><td><span class="badge badge-green">-54.7%</span></td><td><strong>100% (49/49)</strong></td><td>Multi-turn state synchronization with cryptographic drift detection (<code>#73</code>)</td></tr>
            <tr><td><code>graph-delta-v1</code></td><td>Incremental Property-Graph Delta (<code>add/mod/del</code>)</td><td>Stateful Graph</td><td><span class="badge badge-amber">+12.4%</span></td><td><span class="badge badge-cyan">-18.3%</span></td><td><strong>100% (49/49)</strong></td><td>Multi-hop task dependency &amp; DAG state updates</td></tr>
            <tr><td><code>nl-baseline-v1</code></td><td>Structured Markdown / Natural Language</td><td>Stateless</td><td><span class="badge badge-purple">0.0% (Baseline)</span></td><td><span class="badge badge-purple">0.0% (Baseline)</span></td><td><strong>100% (49/49)</strong></td><td>Human-readable fallback (<code>codecFallback</code>) &amp; legacy peers</td></tr>
            <tr><td><code>graph-v1</code></td><td>Full Property Graph (Nodes + Edges)</td><td>Stateless</td><td><span class="badge badge-rose">+137.5%</span></td><td><span class="badge badge-rose">+137.54%</span></td><td><strong>100% (49/49)</strong></td><td>Negative control proving full-graph serialization inflates token cost</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <div>
          <h2 class="section-title"><span class="num">04</span>Opt-In Hub Codec Negotiation &amp; Security Hardening (<code>#70</code> &amp; <code>#76</code>)</h2>
          <p class="section-desc">Zero-breaking-change wire protocol extension on <code>MedusaServer</code> and <code>MedusaClient</code> certified across 7 <code>R-Gate</code> rounds and <code>A-Gate A23</code>.</p>
        </div>
      </div>
      <div class="grid-2">
        <div class="card">
          <h3>Hub Capability Manifest &amp; Upgrade Broadcast (<code>#70</code> / <code>PR #80</code>)</h3>
          <ul class="pm-list">
            <li class="pm-item"><strong><code>GET /version</code> &amp; <code>GET /health</code>:</strong> Exposes <code>version</code>, <code>protocolVersion</code>, <code>gitSha</code>, <code>startedAt</code>, and <code>capabilities</code> (including all 9 registered codecs from <code>server.codecRegistry.listCapabilities()</code>).</li>
            <li class="pm-item"><strong><code>hub.version_updated</code> Broadcast:</strong> Detects version, <code>gitSha</code>, or capability transitions via <code>detectVersionTransition()</code> and broadcasts <code>previousVersion</code>, <code>previousGitSha</code>, <code>previousCapabilities</code>, and <code>capabilityDelta</code> (<code>added</code>, <code>removed</code>, <code>changed</code>).</li>
          </ul>
        </div>
        <div class="card">
          <h3>Opt-In <code>codec</code> / <code>codecEnvelope</code> Negotiation (<code>#76</code> / <code>PR #82</code>)</h3>
          <ul class="pm-list">
            <li class="pm-item"><strong>Multi-Turn Stateful Hydration &amp; Per-Recipient Isolation:</strong> Server and client hydrate multi-turn snapshots (<code>symbolTable</code>, <code>baseState</code>, <code>baseGraph</code>, <code>artifacts</code>) scoped strictly per recipient while verifying SHA-256 artifact digests via <code>store.put(value)</code>.</li>
            <li class="pm-item"><strong>Alias-Aware Routing &amp; Idempotency Parity:</strong> Resolves workspace ID and human name aliases via <code>recipientsMatch()</code>, validates structural fields before and after server-side encoding, and preserves 100% <code>#67</code> retry idempotency.</li>
          </ul>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <div>
          <h2 class="section-title"><span class="num">05</span>8-Lane Fleet Topology &amp; Codex-to-Antigravity Continuity Rebind</h2>
          <p class="section-desc">4 execution engine families tested during sprint execution; both Codex lanes subsequently drained and rebound to Antigravity via G1 continuity capsules.</p>
        </div>
      </div>
      <div class="table-wrap">
        <table class="pr-table">
          <thead>
            <tr><th>Project</th><th>Lane Name</th><th>Role / Gate</th><th>Sprint Engine</th><th>Post-Sprint Engine</th><th>Deliverables &amp; Gate Receipts</th></tr>
          </thead>
          <tbody>
            <tr><td><code>#2</code></td><td><code>Medusa-PM</code></td><td>Coordinator (<code>PM</code>)</td><td><code>antigravity</code> (<code>#1614</code>)</td><td><code>antigravity</code> (<code>#1614</code>)</td><td>Sprint orchestration, Rulings <code>A13/A14/A19/A23</code>, SSOT/Roadmap/Reports (<code>:3426</code>), Codex drain &amp; rebind</td></tr>
            <tr><td><code>#169</code></td><td><code>Medusa-Arc</code></td><td>Architect (<code>A-Gate</code>)</td><td><code>antigravity</code> (<code>#1623</code>)</td><td><code>antigravity</code> (<code>#1623</code>)</td><td>Co-authored <code>#75</code> (<code>PR #77</code>) + exact-SHA <code>A-Gate PASS</code> certifications <code>A9, A10, A11, A12, A19, A23</code></td></tr>
            <tr><td><code>#168</code></td><td><code>Medusa-PRR</code></td><td>Critic (<code>R-Gate</code>)</td><td><code>codex</code> (<code>#1616</code>)</td><td><code>antigravity</code> (<code>#1675</code>)</td><td><code>20</code> <code>R-Gate</code> review rounds across <code>PR #77–#82</code>; rebound via <code>capsule-G1-rebind-antigravity.yaml</code></td></tr>
            <tr><td><code>#170</code></td><td><code>Medusa-INT</code></td><td>Integrator (<code>I-Gate</code>)</td><td><code>codex</code> (<code>#1617</code>)</td><td><code>antigravity</code> (<code>#1676</code>)</td><td>Merged <code>PR #77–#82</code> (<code>--no-ff</code>) to <code>8bcd8534</code> with full Jest + pytest gates; rebound via G1 capsule</td></tr>
            <tr><td><code>#171</code></td><td><code>Medusa-Obsr</code></td><td>Observer (<code>O-Gate</code>)</td><td><code>antigravity</code> (<code>#1625</code>)</td><td><code>antigravity</code> (<code>#1625</code>)</td><td>11-measure process &amp; telemetry ledger + final <code>O-Gate ACCEPT</code> (<code>0492c4fe-6096-42b5-a896-87ce6786c78a</code>)</td></tr>
            <tr><td><code>#172</code></td><td><code>Medusa-Lane-A</code></td><td>Builder Lane A</td><td><code>claude</code> (<code>#1622</code>)</td><td><code>claude</code> (<code>#1622</code>)</td><td><code>Car 01-A</code> (<code>#72</code> / <code>PR #79</code> @ <code>003bc7c0</code>) &amp; <code>Car 02-A</code> (<code>#74</code> / <code>PR #81</code> @ <code>ccb5d241</code>)</td></tr>
            <tr><td><code>#173</code></td><td><code>Medusa-Lane-B</code></td><td>Builder Lane B</td><td><code>claude</code> (<code>#1626</code>)</td><td><code>claude</code> (<code>#1626</code>)</td><td><code>Car 01-B</code> (<code>#73</code> / <code>PR #78</code>), <code>Car 02-B</code> (<code>#70</code> / <code>PR #80</code>), <code>Car 03-A</code> (<code>#76</code> / <code>PR #82</code> @ <code>8bcd8534</code>)</td></tr>
            <tr><td><code>#174</code></td><td><code>Medusa-Lane-C</code></td><td>Open-Weight Lane C</td><td><code>aider 0.86.2</code> (<code>#1627</code>)</td><td><code>aider 0.86.2</code> (<code>#1627</code>)</td><td>Monad-1 Ollama open-weight benchmarks for <code>#75</code> (<code>PR #77</code>) and <code>#74</code> (<code>PR #81</code>)</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <div>
          <h2 class="section-title"><span class="num">06</span>Observer (<code>O-Gate</code>) 11-Measure Sprint Process &amp; Timing Audit (<code>Medusa-Obsr #171</code>)</h2>
          <p class="section-desc">Captured verbatim from <a href="/docs/OBSERVER_LEDGER_MEDUSA_FLEET_2026.html"><code>OBSERVER_LEDGER_MEDUSA_FLEET_2026.md</code></a> (Receipt <code>0492c4fe-6096-42b5-a896-87ce6786c78a</code>).</p>
        </div>
      </div>
      <div class="table-wrap">
        <table class="pr-table">
          <thead>
            <tr><th>#</th><th>Measure</th><th>Sprint Measured Value (<code>#77–#82 @ 8bcd8534</code>)</th><th>Target</th><th>Verdict &amp; Observer Recommendation</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>1</strong></td><td>Operator Interventions</td><td><code>2</code> governance interactions (kickoff + <code>A13/A14</code> local <code>SUITE_SLOT</code> CI equivalence); <code>0</code> mid-sprint rescues</td><td><code>&lt;= 1</code>/wave</td><td><span class="badge badge-green">PASS</span> Pre-check <code>.github/workflows</code> during charter creation</td></tr>
            <tr><td><strong>2</strong></td><td>Dispatch-to-Merge Timing</td><td>Total sprint wall-clock: <strong><code>2h 18m 13s</code></strong> across 6 PRs; median PR open-to-merge: <strong><code>37m 03s</code></strong> (<code>#77</code> 37m, <code>#78</code> 37m, <code>#79</code> 35m, <code>#80</code> 29m, <code>#81</code> 40m, <code>#82</code> 70m)</td><td><code>&lt;= 45m</code> median</td><td><span class="badge badge-green">PASS</span> Pipeline <code>Medusa-INT</code> merges as each PR clears <code>R-Gate</code> + <code>A-Gate</code></td></tr>
            <tr><td><strong>3</strong></td><td>Builder Parallelism</td><td>Wave 1: <code>3/3</code> builders active; Wave 2/3: <code>2/2</code> commercial builders active in parallel after <code>7m</code> queue-alignment hold</td><td><code>100%</code> utilization</td><td><span class="badge badge-green">PASS</span> Automated pre-dispatch lint between <code>LANE_QUEUE.md</code> and Issue assignee</td></tr>
            <tr><td><strong>4</strong></td><td>Forced Re-Syncs / Rebases</td><td><strong><code>0</code></strong> conflict rebases across all 6 PRs; Wave 1 batch merged in <strong><code>50 seconds</code></strong></td><td><code>0</code> conflicts</td><td><span class="badge badge-green">PASS</span> Use runtime capability introspection in parity tests</td></tr>
            <tr><td><strong>5</strong></td><td>CI Red After Ready</td><td><strong><code>0</code></strong> post-ready test failures (<code>392/392</code> Jest across 20 suites + <code>153/153</code> Python <code>pytest</code> green)</td><td><code>0</code> failures</td><td><span class="badge badge-green">PASS</span> Add <code>.github/workflows/ci.yml</code> for native GitHub check-runs</td></tr>
            <tr><td><strong>6</strong></td><td><code>R-Gate</code> Review Rounds</td><td><code>20</code> total rounds across 6 PRs (<code>3.33</code> avg: <code>#77</code> 3, <code>#78</code> 2, <code>#79</code> 3, <code>#80</code> 2, <code>#81</code> 3, <code>#82</code> 7), catching 18 pre-merge findings</td><td><code>&lt;= 2.5</code> avg</td><td><span class="badge badge-amber">WATCH</span> Adopt Pre-PR Stateful Codec &amp; Security Invariant Checklist</td></tr>
            <tr><td><strong>7</strong></td><td>Post-Merge Defects</td><td><strong><code>0</code></strong> post-merge defects on <code>origin/experiment/agent-communication-protocols</code></td><td><code>0</code> defects</td><td><span class="badge badge-green">PASS</span> Preserve dual <code>R-Gate</code> + <code>A-Gate</code> on wire-protocol PRs</td></tr>
            <tr><td><strong>8</strong></td><td>Clears, Retries &amp; Stalls</td><td><code>0</code> mid-sprint context-exhaustion stalls; <code>1</code> expired receipt on unprofiled <code>aider</code> lane (<code>TangleClaw#2961</code>)</td><td><code>0</code> stalls</td><td><span class="badge badge-green">PASS</span> Ship <code>aider</code> wake profile in <code>TangleClaw#2961</code></td></tr>
            <tr><td><strong>9</strong></td><td>Rule Breaches / Omissions</td><td><strong><code>0</code></strong> unauthorized writes or scope breaches; builders properly held when charter/sandbox questions arose</td><td><code>0</code> breaches</td><td><span class="badge badge-green">PASS</span> Annotate host-network vs sandboxed cars in <code>LANE_QUEUE.md</code></td></tr>
            <tr><td><strong>10</strong></td><td>Wakes, Tokens &amp; Models</td><td>Quiet routing (<code>A187.1</code>) honored (<code>3</code> boundary Observer wakes); <code>qwen3-coder-next</code> &amp; <code>qwen3.6:35b-a3b</code> scored <code>9/9 (100%)</code></td><td><code>&lt;= 1</code> wake/wave</td><td><span class="badge badge-green">PASS</span> Default Monad-1 coding lanes to <code>qwen3-coder-next:q4_K_M</code> or <code>qwen3.6:35b-a3b</code></td></tr>
            <tr><td><strong>11</strong></td><td>End-of-Sprint Maintenance</td><td><code>10/10</code> issues closed, <code>3/3</code> milestones closed, <code>0</code> orphan sprint port leases, Codex lanes rebound to Antigravity</td><td>Clean exit</td><td><span class="badge badge-green">PASS</span> Fleet ready for stand-down / drain</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <div>
          <h2 class="section-title"><span class="num">07</span>Architectural Rulings (<code>A9–A23</code>) &amp; Pre-Merge Security Findings Caught</h2>
          <p class="section-desc">Key defects intercepted by <code>Medusa-PRR</code> (<code>R-Gate</code>) and <code>Medusa-Arc</code> (<code>A-Gate</code>) before reaching the base branch.</p>
        </div>
      </div>
      <div class="grid-2">
        <div class="card">
          <h3>Pre-Merge Security &amp; State-Isolation Fixes</h3>
          <ul class="pm-list">
            <li class="pm-item"><strong>Prototype Pollution &amp; Pre-Commit Hash Verification (<code>PR #78</code> R2 · <code>A9</code>):</strong> Blocked <code>__proto__/constructor/prototype</code> path segments in <code>JsonPatchDeltaCodec.applyDiff()</code> and verified <code>target_hash</code> before mutating <code>FlatStateRegister</code>.</li>
            <li class="pm-item"><strong>Atomic Symbol-Table Rollback &amp; Escape Guards (<code>PR #79</code> R2–R3 · <code>A10</code>):</strong> Prevented partial <code>SharedSymbolTable</code> mutation on mid-frame decode rejection and escaped literal <code>{$ref}/{$esc}</code> user payloads.</li>
            <li class="pm-item"><strong>Forged Digest &amp; Cross-Recipient Context Bleed Prevention (<code>PR #82</code> R3–R7 · <code>A20–A23</code>):</strong> Computed SHA-256 via <code>store.put(value)</code> instead of trusting wire <code>(hash, value)</code> pairs, isolated stateful stores per recipient, added workspace ID/name alias matching (<code>recipientsMatch()</code>), and enforced post-encode structural validation.</li>
          </ul>
        </div>
        <div class="card">
          <h3>Governance &amp; Architectural Rulings (<code>A13–A23</code>)</h3>
          <ul class="pm-list">
            <li class="pm-item"><strong>Rulings <code>A13</code> &amp; <code>A14</code> (Local <code>SUITE_SLOT</code> CI Equivalence):</strong> Co-signed by <code>Medusa-PM</code> + <code>Medusa-Arc</code> under Operator authorization because <code>Jason-Vaughan/Medusa</code> has <code>0</code> GitHub Actions workflows; required full local Jest + Python <code>pytest</code> execution inside <code>Medusa-INT</code> <code>I-Gate</code>.</li>
            <li class="pm-item"><strong>Scoped Ruling <code>A19</code> (External Host Execution of 27 Live Monad-1 Calls):</strong> Authorized recording the 27 live HTTP <code>/api/chat</code> evaluations against <code>http://monad-1.tail123678.ts.net:11435</code> after <code>Medusa-Lane-A</code>'s sandboxed session declined outbound network probes.</li>
          </ul>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <div>
          <h2 class="section-title"><span class="num">08</span>Top 3 Observer Process Recommendations &amp; Next-Phase Rollout</h2>
          <p class="section-desc">Final ranked process improvements from <code>Medusa-Obsr (#171)</code> for future TangleClaw multi-engine sprints.</p>
        </div>
      </div>
      <div class="grid-3">
        <div class="subcard">
          <span class="pillar-num">Recommendation #1 (Measure #6)</span>
          <h4>Pre-PR Stateful Codec &amp; Security Checklist</h4>
          <p>Mandate a pre-PR self-check covering per-recipient context binding (<code>recipientsMatch()</code>), content-addressed digest verification (<code>store.put(value)</code>), post-encode validation, and atomic decode rollback to compress 7-round review cycles like <code>PR #82</code> down to <code>&lt;= 2</code> rounds.</p>
        </div>
        <div class="subcard">
          <span class="pillar-num">Recommendation #2 (Measures #3 &amp; #9)</span>
          <h4>Automated Pre-Dispatch Queue &amp; Sandbox Lint</h4>
          <p>Verify <code>TRAIN_CHARTER</code> vs <code>LANE_QUEUE.md</code> vs GitHub Issue assignee and check whether a Car requires outbound host-network access (e.g., Monad-1 Ollama probes) before dispatching to a sandboxed builder lane.</p>
        </div>
        <div class="subcard">
          <span class="pillar-num">Recommendation #3 (Measures #8 &amp; #10)</span>
          <h4>Open-Weight Wake Profile &amp; Qwen3 Defaults (<code>TC#2961</code>)</h4>
          <p>Add an <code>aider</code> engine wake profile in TangleClaw (<code>#2961</code>) and default Monad-1 open-weight lanes to <code>qwen3-coder-next:q4_K_M</code> or <code>qwen3.6:35b-a3b (think: false)</code> (<code>100%</code> 9-codec fidelity at <code>3.0–4.3s</code> vs <code>gpt-oss:120b</code>'s <code>77.8%</code>).</p>
        </div>
      </div>
    </section>

    <footer>
      Medusa Sprint Report <code>v1.3.0</code> · <em>TangleClaw'd into existence — Built by TangleClaw (Project: Medusa-PM #2)</em> ·
      <a href="/docs/MASTER_SSOT.html">Master SSOT</a> · <a href="/roadmap/">Roadmap Board</a> · <a href="/reports/">All Sprint Reports</a>
    </footer>
  </main>
  ${FOOTER_SCRIPT}
</body>
</html>`;
}

/**
 * Generates all Sprint Report HTML files in `sprint-reports/`.
 */
export function generateSprintReports() {
  fs.mkdirSync(path.join(REPORTS_OUT, 'v1.3.0'), { recursive: true });
  fs.mkdirSync(path.join(REPORTS_OUT, 'v1.1.0-phase1'), { recursive: true });
  fs.mkdirSync(path.join(REPORTS_OUT, 'v1.0.0-rc2'), { recursive: true });

  fs.writeFileSync(path.join(REPORTS_OUT, 'index.html'), buildHubHtml(), 'utf8');
  fs.writeFileSync(path.join(REPORTS_OUT, 'v1.3.0', 'index.html'), buildV130Html(), 'utf8');
  fs.writeFileSync(path.join(REPORTS_OUT, 'v1.1.0-phase1', 'index.html'), buildV110Phase1Html(), 'utf8');
  fs.writeFileSync(path.join(REPORTS_OUT, 'v1.0.0-rc2', 'index.html'), buildV100Rc2Html(), 'utf8');
  console.log('Generated Medusa Sprint Reports Hub and v1.3.0 / v1.1.0-phase1 / v1.0.0-rc2 reports in sprint-reports/');
}

if (process.argv[1] === __filename) {
  generateSprintReports();
}
