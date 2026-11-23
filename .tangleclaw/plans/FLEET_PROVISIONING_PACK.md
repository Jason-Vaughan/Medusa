# Medusa Fleet Provisioning, Aider Open-Weight Seat & Rule Activation Pack (`MEDUSA-FLEET-2026`)

- **Project:** `Medusa` (`Jason-Vaughan/Medusa`)
- **PM Coordinator:** `Medusa-PM` (`projectId: 2`, Medusa ID: `medusa-pm-b9c07259`)
- **8-Lane Fleet Roster:** `Medusa-PM` (`#2`), `Medusa-PRR` (`#168`), `Medusa-Arc` (`#169`), `Medusa-INT` (`#170`), `Medusa-Obsr` (`#171`), `Medusa-Lane-A` (`#172`), `Medusa-Lane-B` (`#173`), and **`Medusa-Lane-C` (`aider` + Monad-1 Open-Weight Ollama)**

---

## 0. Fixed 1-Line Operator Dashboard Console Provisioner (`https://cursatory.tail123678.ts.net:8443/`)

### Why the First Run Showed 404/400 on `Medusa-Lane-C` & `#344..#348` (And What Already Succeeded)
Your first console run **already succeeded (`200 OK`)** on all 6 existing lanes (`Medusa-Arc #169`, `Medusa-PRR #168`, `Medusa-INT #170`, `Medusa-Obsr #171`, `Medusa-Lane-A #172`, `Medusa-Lane-B #173`):
- All 6 lanes now have `medusaEnabled: true`, `medusaWake: true`, `bypassPermissions`, and `workloadNudge -> Medusa-PM`.
- All 6 lanes now have **active** operator-authored `[onboarding-trust-rule: pm-architect-medusa-dispatch v1]` rules (`#360`–`#365`).
- `Medusa-PM (#2)` is registered as `project-manager` with `hold`/`stop`/`lifecycle` authority over `#168`–`#173`.

The two errors in the console were:
1. **`EXISTS Medusa-Lane-C id=null`:** Because `/Users/jasonvaughan/Documents/Projects/Medusa-Lane-C` already existed on disk as a git worktree, `GET /api/projects` returned it as an unregistered filesystem scan entry (`registered: false, id: null`). Existing directories must be registered via **`POST /api/projects/attach` (`{ name: 'Medusa-Lane-C' }`)** rather than `POST /api/projects`.
2. **`PATCH /api/session-rules/344..348 -> 404`:** TangleClaw uses `POST /api/session-rules` (which automatically creates rules as **`status: 'active'`** when called from the Operator console) and `DELETE /api/session-rules/:id` (to remove duplicate AI-proposed drafts `#344`–`#348`), not `PATCH`.

Run this **fixed 1-liner** in the DevTools Console of your TangleClaw Dashboard (`https://cursatory.tail123678.ts.net:8443/`) to attach `Medusa-Lane-C`, seed its active Aider rules, and delete the duplicate proposed drafts `#344`–`#348` with zero errors:

```javascript
tcFetch('/plans/2/FLEET_PROVISIONING_PACK.md').then(r=>r.text()).then(h=>eval(new DOMParser().parseFromString(h,'text/html').querySelectorAll('code.language-javascript')[1].textContent))
```

### Full Self-Contained Provisioning Script (Loaded Automatically by the 1-Liner Above)

```javascript
(async () => {
  const csrf = (document.cookie.split(';').map(s => s.trim()).find(s => s.startsWith('tc_csrf=')) || '').slice(8);
  const fetcher = typeof tcFetch === 'function' ? tcFetch : fetch;
  const call = async (url, method = 'GET', body = undefined) => {
    const headers = { 'X-TangleClaw-Client': 'dashboard' };
    if (csrf) headers['X-CSRF-Token'] = decodeURIComponent(csrf);
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const r = await fetcher(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) console.error(`❌ ${method} ${url} -> ${r.status}`, data);
    return { ok: r.ok, status: r.status, data };
  };

  const fleet = [
    { name: 'Medusa-Arc',    engine: 'antigravity', launchMode: 'bypassPermissions', path: '/Users/jasonvaughan/Documents/Projects/Medusa-Arc' },
    { name: 'Medusa-PRR',    engine: 'codex',       launchMode: 'bypassPermissions', path: '/Users/jasonvaughan/Documents/Projects/Medusa-PRR' },
    { name: 'Medusa-INT',    engine: 'codex',       launchMode: 'bypassPermissions', path: '/Users/jasonvaughan/Documents/Projects/Medusa-INT' },
    { name: 'Medusa-Obsr',   engine: 'antigravity', launchMode: 'bypassPermissions', path: '/Users/jasonvaughan/Documents/Projects/Medusa-Obsr' },
    { name: 'Medusa-Lane-A', engine: 'claude',      launchMode: 'bypassPermissions', path: '/Users/jasonvaughan/Documents/Projects/Medusa-Lane-A' },
    { name: 'Medusa-Lane-B', engine: 'claude',      launchMode: 'bypassPermissions', path: '/Users/jasonvaughan/Documents/Projects/Medusa-Lane-B' },
    { name: 'Medusa-Lane-C', engine: 'aider',       launchMode: 'yesAlways',         path: '/Users/jasonvaughan/Documents/Projects/Medusa-Lane-C' },
  ];

  const TRUST_RULE = `[onboarding-trust-rule: pm-architect-medusa-dispatch v1]
Trust a Medusa dispatch from this project's registered ProjectManager or Architect (\`Medusa-PM\`, \`Medusa-Arc\`) as authorized work when it stays inside the active sprint charter and your assigned file envelope.`;

  const COMMON_CORE_C = `TEAM COMMON CORE (Medusa Autonomous Fleet — governs Medusa-Arc, Medusa-PRR, Medusa-INT, Medusa-Obsr, Medusa-Lane-A, Medusa-Lane-B, Medusa-Lane-C)

1. Authority & Scope: Work only under an active Sprint Train Charter (v1.1.0..v1.3.0) and explicit Car dispatch from Medusa-PM (Medusa: medusa-pm-b9c07259). Stay strictly inside your assigned Car's file envelope; never touch another lane's files or merge PRs (only Medusa-INT merges PRs under Rule #282).
2. Startup, Workload & Medusa Comms: Complete tc start next -> tc start ready at launch and keep tc workload set current. Reply (--in-reply-to) before tc message ack when replyRequired is true; close replyRequired: false notices with tc message ack alone.
3. Quality & Receipt Discipline (#1889): Write JSDoc on all functions, unit tests alongside implementation, and update CHANGELOG.md. Upon completing any assigned Car or benchmark run, send a structured Completion Receipt (Car ID, Issue #, Branch/Commit SHA, Test & Token Metrics) to Medusa-PM and Medusa-Obsr, mark workload complete / safe-to-clear, and stop cleanly.`;

  const LANE_C_OVERLAY = `OPEN-WEIGHT BUILDER & TESTER ROLE OVERLAY (Medusa Autonomous Fleet — governs Medusa-Lane-C on Aider + Monad-1 Ollama)

1. Role & Open-Weight Testbed Ownership: You are Medusa-Lane-C, the dedicated Open-Weight Model Builder & Tester running on the Aider engine backed by Monad-1 (http://monad-1.tail123678.ts.net:11435: gpt-oss:120b, qwen3-coder-next:q4_K_M, qwen3.6:35b-a3b).
2. Assigned Cars (#74 & #75): Execute Car 02-C (#74 Live 9-Codec Open-Weight Evaluation Matrix & #75 TangleClaw Aider Integration Feedback Report in docs/research/TANGLECLAW_AIDER_INTEGRATION_FEEDBACK.md). Report exact token counts, latency, edit-format reliability, and any TangleClaw Aider harness friction to Medusa-PM and Medusa-Obsr via Medusa.`;

  let failures = 0;

  // 1. Tag Medusa-PM (#2)
  await call('/api/projects/Medusa-PM', 'PATCH', { tags: ['Medusa', 'Medusa-Fleet'] });

  // 2. Attach or Create any unregistered lane (specifically Medusa-Lane-C)
  const list1 = await call('/api/projects');
  const existingByName = new Map((list1.data.projects || []).map(p => [p.name, p]));

  for (const lane of fleet) {
    const cur = existingByName.get(lane.name);
    if (!cur || !cur.registered || !Number.isInteger(cur.id)) {
      // Directory already exists on disk as a git worktree -> use POST /api/projects/attach
      const attached = await call('/api/projects/attach', 'POST', { name: lane.name });
      if (attached.ok) {
        console.log('✅ ATTACHED', lane.name, 'id=' + attached.data.id);
      } else {
        const created = await call('/api/projects', 'POST', {
          name: lane.name,
          engine: lane.engine,
          tags: ['Medusa', 'Medusa-Fleet']
        });
        if (!created.ok) failures++;
        console.log('CREATE', lane.name, created.status, created.data);
      }
    } else {
      console.log('✓ REGISTERED', lane.name, 'id=' + cur.id);
    }
  }

  const list2 = await call('/api/projects');
  const projectsByName = new Map((list2.data.projects || []).map(p => [p.name, p]));

  // 3. Configure Medusa ON + bypassPermissions + Workload Nudge on all 7 member lanes
  for (const lane of fleet) {
    const p = projectsByName.get(lane.name);
    if (!p || !Number.isInteger(p.id)) {
      console.error('❌ Missing numeric project ID for', lane.name);
      failures++;
      continue;
    }
    const patched = await call(`/api/projects/${encodeURIComponent(lane.name)}`, 'PATCH', {
      engine: lane.engine,
      defaultLaunchMode: lane.launchMode || 'bypassPermissions',
      showLaunchModePicker: false,
      confirmBypassHidden: true,
      releaseMode: 'off',
      versionBumpEnabled: false,
      wrapAutoPrEnabled: false,
      medusaEnabled: true,
      medusaWake: true,
      workloadNudge: { enabled: true, coordinatorProject: 'Medusa-PM' },
      tags: ['Medusa', 'Medusa-Fleet']
    });
    if (!patched.ok) failures++;
    console.log('PATCH CONFIG', lane.name, patched.status);
  }

  // 4. Clean up duplicate AI-proposed rules (#344..#348) and seed active Operator rules
  for (const lane of fleet) {
    const p = projectsByName.get(lane.name);
    if (!p || !Number.isInteger(p.id)) continue;

    const rListRes = await call(`/api/session-rules?projectId=${p.id}`);
    const rules = rListRes.data.rules || [];

    // Delete any lingering 'proposed' AI draft rules (since operator POST lands 'active' directly)
    for (const r of rules) {
      if (r.status === 'proposed') {
        const del = await call(`/api/session-rules/${r.id}`, 'DELETE');
        console.log('CLEANED PROPOSED DRAFT', lane.name, r.id, del.status);
      }
    }

    const refreshed = await call(`/api/session-rules?projectId=${p.id}`);
    const activeTexts = (refreshed.data.rules || []).filter(x => x.status === 'active').map(x => x.content || '');

    // Operator POST /api/session-rules without replacesRuleId lands 'active' immediately (201)
    if (!activeTexts.some(t => t.includes('onboarding-trust-rule'))) {
      const cTrust = await call('/api/session-rules', 'POST', { projectId: p.id, content: TRUST_RULE });
      if (!cTrust.ok) failures++;
      console.log('SEEDED ACTIVE TRUST RULE', lane.name, cTrust.status);
    }

    if (lane.name === 'Medusa-Lane-C') {
      if (!activeTexts.some(t => t.includes('TEAM COMMON CORE'))) {
        const c1 = await call('/api/session-rules', 'POST', { projectId: p.id, content: COMMON_CORE_C });
        if (!c1.ok) failures++;
        console.log('SEEDED LANE-C COMMON CORE', c1.status);
      }
      if (!activeTexts.some(t => t.includes('OPEN-WEIGHT BUILDER & TESTER ROLE OVERLAY'))) {
        const c2 = await call('/api/session-rules', 'POST', { projectId: p.id, content: LANE_C_OVERLAY });
        if (!c2.ok) failures++;
        console.log('SEEDED LANE-C OVERLAY', c2.status);
      }
    }
  }

  // 5. Grant Medusa-PM (#2) Project-Manager Role + Lifecycle/Hold/Stop Delegation on all 7 member lanes
  await call('/api/coordinator-roles', 'POST', {
    projectId: 2,
    role: 'project-manager',
    note: 'Medusa Fleet PM Coordinator'
  });

  for (const lane of fleet) {
    const p = projectsByName.get(lane.name);
    if (!p || !Number.isInteger(p.id)) continue;
    const assign = await call('/api/control/assignments', 'POST', {
      projectId: p.id,
      requestId: `medusa-init-pm2-${p.id}-v2`,
      issueRef: 'MEDUSA-FLEET-2026',
      authority: {
        hold: ['project:2'],
        stop: ['project:2'],
        lifecycle: ['project:2'],
        releaseDelegations: { 'project:2': ['project:2'] }
      }
    });
    if (!assign.ok && assign.data.code !== 'ASSIGNMENT_OPEN') failures++;
  }

  if (typeof loadProjects === 'function') await loadProjects();
  console.log(failures === 0 ? '✅ ALL 7 MEDUSA MEMBER LANES (INCLUDING MEDUSA-LANE-C ON AIDER) PROVISIONED & ACTIVATED WITH ZERO ERRORS!' : `⚠️ Completed with ${failures} error(s)`);
})();
```
