# Medusa Research Charter: Efficient Agent-to-Agent Communication (`#71`)

- **Repository:** `Jason-Vaughan/Medusa`
- **Research Issue:** [#71 — [research] Efficient Agent-to-Agent Communication: Structured Protocols, Graphs, State Deltas, and Latent Communication Feasibility](https://github.com/Jason-Vaughan/Medusa/issues/71)
- **Experimental Branch:** `experiment/agent-communication-protocols` (branched from `origin/main` `@c360ef6`, preserving `Medusa#67` send idempotency and `Medusa#68` ISO 8601 heartbeat fixes)
- **Isolated Worktree:** `/Users/jasonvaughan/Documents/Projects/Medusa-exp-comms`
- **Production Safety Boundary:** Zero changes to `main` or production Medusa message handling (`src/medusa/medusa-server.js`, `src/medusa/client/MedusaClient.js`, `WS_CONSUMER_CONTRACT.md`).

---

## 1. Fleet Status & Worktree Reconciliation

1. **Git Worktree Repair Completed:**
   - Renaming `/Users/jasonvaughan/Documents/Projects/Medusa` -> `/Users/jasonvaughan/Documents/Projects/Medusa-PM` had broken the `.git` pointers in the six sibling fleet worktrees (`Medusa-Arc`, `Medusa-INT`, `Medusa-PRR`, `Medusa-Obsr`, `Medusa-Lane-A`, `Medusa-Lane-B`).
   - Repaired via `git worktree repair` so all 6 sibling directories are valid Git worktrees again.
2. **TangleClaw Fleet Session Status:**
   - Projects `#168` (`Medusa-PRR`), `#169` (`Medusa-Arc`), `#170` (`Medusa-INT`), `#171` (`Medusa-Obsr`), `#172` (`Medusa-Lane-A`), and `#173` (`Medusa-Lane-B`) are registered in TangleClaw with their Role Overlays (`#342`–`#358`), and their onboarding trust rules (`#344`–`#348`) are currently in `status: 'proposed'`, with `session: null` (not yet launched in tmux panes).
   - Once the Operator approves rules `#344`–`#348` and launches the fleet panes (or for Phase 2 live cross-session validation), `Medusa-PM` will dispatch them directly over Medusa (`tc message send`).

---

## 2. Non-Overlapping Decomposition & File Ownership Map

All experimental artifacts live strictly inside the isolated `experiment/agent-communication-protocols` branch with clean directory boundaries:

| Module / Track | Fleet Owner | File Scope (Disjoint) | Deliverables |
|---|---|---|---|
| **Track 1: Architecture, Latent Feasibility & TangleClaw Integration Spec** | `Medusa-Arc` / Research Track | `docs/research/AGENT_COMMUNICATION_RESEARCH.md`<br>`docs/research/TANGLECLAW_CODEC_INTEGRATION_SPEC.md` | Candidate A–F analysis, LatentMAS/KV-cache feasibility evaluation, authority boundaries, TangleClaw switchboard codec negotiation spec |
| **Track 2: Pluggable Codec Framework & Codecs A–E** | `Medusa-Lane-A` (Builder Car A) | `src/medusa/experiments/codecs/BaseCodec.js`<br>`src/medusa/experiments/codecs/CodecRegistry.js`<br>`src/medusa/experiments/codecs/TokenEstimator.js`<br>`src/medusa/experiments/codecs/NaturalLanguageCodec.js`<br>`src/medusa/experiments/codecs/CompactJsonCodec.js`<br>`src/medusa/experiments/codecs/GraphCodec.js`<br>`src/medusa/experiments/codecs/GraphDeltaCodec.js`<br>`src/medusa/experiments/codecs/TypedCommandCodec.js`<br>`src/medusa/experiments/codecs/index.js` | Pluggable `encode`/`decode`/`validate`/`capabilities` interface, Approaches A–E, versioned schemas, semantic & structural validators, human audit projection |
| **Track 3: 10-Scenario Benchmark Harness, Fixtures & Unit Tests** | `Medusa-Lane-B` (Builder Car B) | `benchmarks/agent-communication/scenarios.js`<br>`benchmarks/agent-communication/harness.js`<br>`benchmarks/agent-communication/run-benchmark.js`<br>`benchmarks/agent-communication/results/latest-results.json`<br>`benchmarks/agent-communication/results/BENCHMARK_REPORT.md`<br>`src/medusa/experiments/codecs/codecs.test.js` | 10 deterministic multi-agent scenarios (including 30-turn sprint exchange, disconnect recovery, concurrent conflict, and adversarial hallucination injection), Jest test suite, reproducible benchmark report |
| **Track 4: Independent Critic / R-Gate Audit** | `Medusa-PRR` | Read-only audit across all tracks | 7-Goal Critic + 4-Goal PRR verification of round-trip fidelity, hallucination detection claims, and production isolation |
| **Track 5: Open Backlog Triage (`Medusa#70`)** | `Medusa-PM` / `Medusa-Lane-A` | Tracked on GitHub `#70` | Scheduled as next production feature chunk (`feat/issue-70-hub-version-capabilities`) after `#71` experimental spike review |

---

## 3. Candidate Communication Codecs (A–F)

1. **`nl-baseline-v1` (`NaturalLanguageCodec`):**
   - Full markdown/prose messages matching current Medusa + TangleClaw switchboard dispatches (PRR envelopes, Builder receipts, Architect A-Gate verdicts).
2. **`compact-json-v1` (`CompactJsonCodec`):**
   - Schema-validated, short-keyed typed JSON envelopes (`task.assign`, `state.update`, `review.request`, `review.findings`, `decision.verdict`, `dependency.notify`, `chunk.receipt`, `exception.escalate`).
3. **`graph-v1` (`GraphCodec`):**
   - In-memory property graph (`nodes: [{id, type, attrs}]`, `edges: [{from, to, rel, attrs}]`) modeling agents, issues, PRs, commits, files, test suites, constraints, and verdicts.
4. **`graph-delta-v1` (`GraphDeltaCodec`):**
   - Versioned shared graph state (`baseVersion`, `targetVersion`, `stateDigest`) sending only incremental operations (`upsertNode`, `removeNode`, `upsertEdge`, `removeEdge`) with optimistic concurrency conflict detection (`VERSION_CONFLICT`), missed-delta detection (`MISSING_BASE_VERSION`), and snapshot resync.
5. **`typed-cmd-v1` (`TypedCommandCodec`):**
   - Minimal canonical DSL + artifact references (e.g., `review.request(pr=69,head="4c3d6bc",issue=[67,64],scope=["src/medusa/medusa-server.js"],tests="252/252")`) that avoids both English prose filler and verbose JSON/graph structural wrappers.
6. **`latent-feasibility` (Research Track Only):**
   - Formal evaluation of hidden-state / KV-cache / soft-token communication (LatentMAS, Coconut, ThoughtVectors) explaining why cross-family model fleets (Claude + Codex + Gemini + open-weight) cannot share latent states without trained projection adapters and open weight access, and why JSON-serialized graphs still pass through standard BPE tokenizers.
