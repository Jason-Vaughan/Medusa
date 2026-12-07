# CHANGELOG

## [Unreleased]

### Internal
- **README & Citation Sync with Zenodo v3.0.0 (1,453-Call Study).** Updated `README.md`, `CITATION.cff`, and embedded paper figures (`fig-architecture.png`, `fig8-phase2-scaling-curve.png`, `fig10-phase3-baselines-falsification.png`, `fig11-phase3-hotpotqa-and-production.png`) to match the audited v3.0.0 Zenodo archive (`10.5281/zenodo.24951076`, Concept DOI `10.5281/zenodo.24882910`), covering Phase 2 scaling, the Ollama `eval_count` telemetry pitfall under `format="json"`, Phase 3 stronger baselines (BM25/regex), external HotpotQA, incomplete-metadata falsification, and anonymized production traces.
- **README Launch Polish.** Added release/DOI badges, a sharp above-the-fold value proposition, an empirical benchmark highlights table with the two JOSS paper figures, a 30-second zero-API-key quickstart, and a Community & Benchmark Reports section linking GitHub Discussions and Issues.

## [1.4.1] - 2026-12-06

### Fixed
- **Issue #91: Pure-Node.js `.git` Fallback for `resolveGitSha()`.** `GET /version`, `GET /health`, and the WS `registered` handshake no longer report `gitSha: "unknown"` when `git rev-parse HEAD` cannot run under a minimal-`PATH` daemon environment (e.g. macOS `launchd`). Extracted `resolveGitSha()` into `src/medusa/resolveGitSha.js`, which now falls back to inspecting `.git` directly (loose refs, detached `HEAD`, `packed-refs`, and linked worktrees/submodules via `gitdir:` + `commondir`) before falling back further to `MEDUSA_GIT_SHA` or `"unknown"` (#91).

## [1.4.0] - 2026-12-05

### Added
- **Issue #87: JOSS Manuscript & Citation Metadata.** Added the Journal of Open Source Software paper (`paper/paper.md`, `paper/paper.bib`) with two high-DPI summary figures (`paper/fig-architecture.png`, `paper/fig5-expD-hub-compiled-graph.png`), and `CITATION.cff` (#87).
- **Issue #85: JOSS Repository Readiness.** Added a Node.js 20 and Python 3.11 CI matrix, an offline communication-benchmark command, Contributor Covenant 2.1 governance, and concise installation, architecture, testing, and contribution documentation (#85).
- **Ten-Codec Registry and Rosetta Profiles.** Documented the integrated `CodecRegistry` set, including `positional-compact-v1`, and the five workload profiles `stateless-cli`, `sprint-blackboard`, `reasoning-safe`, `audit-slice`, and opt-in `positional-compact`.
- **Issue #67: Durable Send Idempotency & Receipt Reconciliation.** Added caller-supplied `idempotencyKey` support to `POST /messages/direct`, atomic persistence of `offlineQueues` and `idempotencyRecords` across Hub restarts and session clear/relaunch handoffs, `409 IDEMPOTENCY_KEY_CONFLICT` refusal on mismatched recipient/payload reuse, and read-only receipt reconciliation via `GET /messages/receipts/:idempotencyKey` (#67).

### Fixed
- **Hub Compiled-Graph and Decoder Hardening.** Recorded the Hub's compiled-graph integration and decoder fixes for safe canonical-message recovery, profile selection, and fail-closed fallback behavior.
- **Repository Hygiene and Privacy.** Removed internal fleet-planning artifacts and replaced environment-specific benchmark host and filesystem references with portable local-server configuration (#85).
- **Issue #66: Heartbeat Log Deduplication and ISO 8601 Timestamps.** Updated `MedusaServer` to log listener heartbeats only when a workspace's status is first seen or changes (`active`/`idle`), gated per-beat logging behind `DEBUG`, cleared listener status upon workspace disconnect/deregistration, and prefixed server log lines with ISO 8601 timestamps (#66).
- **Issue #64: Preserve Hub Message ID Across A2A Propagation.** Stored the A2A ledger identifier on `msgPayload.a2aId` instead of overwriting `msgPayload.id` in `POST /messages/direct`, preventing ACK and idempotency ID mismatches (#64).

### Internal
- **Issue #71: Agent-to-Agent Communication Research Framework & Benchmark Suite (`experiment/agent-communication-protocols`).** Added isolated experimental codec framework (`src/medusa/experiments/codecs/`), implementations of `nl-baseline-v1`, `compact-json-v1`, `graph-v1`, `graph-delta-v1`, and `typed-cmd-v1`, direct latent communication feasibility analysis (`docs/research/AGENT_COMMUNICATION_RESEARCH.md`), TangleClaw integration specification (`docs/research/TANGLECLAW_CODEC_INTEGRATION_SPEC.md`), and a reproducible 10-scenario benchmark harness (`benchmarks/agent-communication/`) with 17 unit tests (#71).

## [1.0.0-rc2] - 2026-08-16

### Added
- **Issue #31: Direct WebSocket Delivery & Store-and-Forward Queueing.** Implemented a WebSocket-based real-time communication channel on the Medusa Hub supporting direct and broadcast message delivery, with store-and-forward in-memory caching to buffer messages sent to registered but offline workspaces (#31, #25, #26).
- **Issue #36: Clean Workspace Deregistration.** Added the `DELETE /workspaces/:id` HTTP endpoint in `medusa-server.js` to allow WebSocket clients to cleanly deregister on shutdown and avoid stale leases (#36).
- **Issue #49: Loop Discovery and Transcript Retention.** Implemented the `GET /loops` list endpoint with optional participant filtering, and stored round messages in the `messages` loop field to support querying the complete loop transcript with `include=messages` (#49).
- **Issue #51: Custom Workspace Registration Names.** Enhanced the WebSocket `register` frame to accept optional custom `name` parameters, saving them in the workspace registry (#51).

### Changed
- **Issue #27: Enforced Fail-Closed Security.** Removed all default `A2A_SECRET` fallbacks (such as `medusa-please`) across the CLI and servers, enforcing a strict fail-closed validation check at startup to protect live deployments (#27).
- **Professional Documentation Alignment.** Fully rewrote `README.md` to establish a professional tone, define the public WebSocket coordination contract, and provide complete step-by-step DIY provisional patent filing guidelines.
- **Issue #50: Forced Close Halted Semantics.** Updated loop termination so that a close signal with `reason: 'force-done'` or `forced: true` transitions the loop to `halted` instead of `complete` (#50).
- **Issue #51: Roster Display Name Collisions.** Updated fallback workspace display naming to drop only the trailing hex suffix segment (rather than everything after the first hyphen) to prevent naming collisions (#51).
- **Issue #52: Loop Round Advancement.** Appended explicit `replyEndpoint` and `replyInstruction` parameters in loop invites to guide target AIs on loop round posts (#52).
- **Issue #53: Send-By-Name Ambiguity.** Enhanced `resolveWorkspaceId` to resolve workspaces by registered name, connection ID, or exact ID, returning a 400 error with matches if a name collision is detected (#53).
- **Issue #54: Target-Response Wall-Clock Guard.** Initialized loop `startedAt` as null and updated it upon the target's first response, so the wall-clock guard counts only from when loop execution actually starts (#54).

### Fixed
- **Issue #37: Stale Registration Reaping.** Implemented automatic cleanup of disconnected workspaces on WebSocket close and a `lastSeen` TTL-expire verification check on `GET /workspaces` query to prevent memory leaks and dead workspace selection (#37).
- **Issue #19: Husky Commit Validation.** Resolved test-suite and lock contentions to re-enable strict Husky pre-commit validation gates for commit checks without `--no-verify` bypasses (#19).
- **Issue #47: Loop Invitation Deadlock Fix.** Fixed loop initiation deadlock by enqueuing a loop invitation message to the target workspace's inbox on loop opening (#47).

## [1.0.0-rc] - 2026-05-24
### Added
- **Phase 4: Production Readiness (Security & Distribution).**
- **Autonomous Capacity Expansion:** Formalized the Chunk 34 autonomous scaling protocol with real-time load detection, HITL spawn approval, and graceful self-termination.
- **Testing Discipline:** Established strict `GEMINI.md` rules and a Husky pre-commit hook enforcing Node.js/Python cross-test suite validation.
- **Distribution Automation:** Created `scripts/build-distribution.sh` for generating portable, production-grade `.tar.gz` artifacts.
- **Robust Installer:** Enhanced `INSTALL.sh` with fail-fast dependency checks and idempotent virtual environment management.
- **Upgrade Path:** Formalized documentation for migrating from v0.8.x beta to v1.0-rc.

### Changed
- **Network Default Hardening:** Services now bind strictly to `127.0.0.1` by default. Remote coordination now requires explicit opt-in and a TLS wrapper (Tailscale/VPN recommended).
- **HMAC Standardization:** Aligned HMAC replay windows to a strict 300s (5-minute) threshold across all components.
- **FastAPI Modernization:** Migrated A2A node from deprecated `on_event` handlers to the modern `lifespan` context manager.
- **Telemetry Exposure:** Expanded `/telemetry` API to expose `messageHistory`, enabling end-to-end observability and automated testing of system events.

### Fixed
- **Coverage Gap:** Hit >75% coverage target for core modules (`llm.py`, `tangleclaw.py`, `supervisor.py`, `execution.py`) with 10+ new targeted test cases.
- **Regressions:** Fixed 9 critical regressions in route registration and startup initialization introduced during architectural cleanup.
- **Port Conflict Protection:** Configured E2E tests to run on non-colliding port ranges (3900+).

## [0.8.2-beta] - 2026-05-14
### Added
- **Issue #19: Advanced Capabilities & Profiles (Dynamic Trust).**
- **Administrative CLI:** Added `medusa a2a profile/grant/peer` for mesh-wide governance.
- **Scoped Pre-approval:** Pattern-based grants for bypassing HITL prompts in trusted workspaces.
- **Ledger Hygiene:** Implemented dual-threshold pruning (7d routine, 30d audit) for tasks and messages.
- **Peer Quarantine:** Manual and automatic isolation of rogue nodes with audit trail preservation.

### Fixed
- **Issue #18 Phase 5:** Resolved critical mesh synchronization hangs by standardizing on timezone-naive UTC for SQLite stability.
- **Governance Accuracy:** Implemented word-bounded regex for critical keyword detection to prevent 'Scunthorpe Problem' false positives.

## [0.8.1-beta] - 2026-05-06
### Added
- **Issue #18 Phase 4: High-Density Mutation Cleanup.** Hardened core component tests to eliminate logic-based survived mutants.
- **Enhanced MedusaListener Tests:** Comprehensive coverage for configuration defaults, environment variable overrides (`MEDUSA_RESPONSE_MODE`, etc.), and complex server availability/recovery logic.
- **Hardened MCP Server Tests:** Added AI provider initialization verification and multi-provider fallback routing tests.
- **A2A Communication Hardening:** Implemented edge-case handling for empty response bodies and non-2xx status codes in `medusa-server.js`.
- **Mutation Tracking Utility:** Added `scripts/summarize-mutants.js` for session-to-session resilience monitoring.

### Changed
- **Stryker Configuration Optimization:** Switched to the `command` runner for improved reliability in the current environment and refined `ignorePatterns` to exclude non-JS assets and virtual environments.

### Fixed
- **ConfigManager Logic Branches:** Covered interactive setup and reconfiguration confirmation paths in `ConfigManager.test.js`.

## [0.8.0-beta] - 2026-05-06
### Added
- **Chunk 32: Advanced Task Decomposition 2.0 (Recursive Splitting).** Tasks can now meet complexity thresholds and trigger their own decomposition recursively, up to a limit of 3 levels.
- **Dependency Mesh Visualization:** Real-time dependency tracking with visual identifiers in the dashboard.
- **Recursive Status Propagation:** Implemented automatic parent completion/failure based on the collective outcome of sub-tasks.

### Changed
- **Security Hardening (A2A Handshake):** Replaced raw `X-Medusa-Secret` header transmission with **HMAC-SHA256 signatures** (`X-Medusa-Signature` and `X-Medusa-Timestamp`) across all Node.js and Python mesh components.
- **Python Standardization:** Replaced deprecated `datetime.utcnow()` with `datetime.now(UTC)` throughout the A2A node.
- **Pydantic v2 Migration:** Updated A2A models to use `model_config = ConfigDict(from_attributes=True)`.

### Fixed
- **Test Suite Stabilization:** Fixed 16 failing tests in the A2A ledger and consensus modules, standardizing on AsyncMock and UTC-aware timestamps.
- **Zombie Task Recovery:** Fixed regressions in the swarm self-healing logic.

## [0.7.11-beta] - 2026-05-05
### Added
- **Chunk 31: Swarm Self-Healing & Auto-Recovery.**
- **Rogue Node Isolation:** Implemented automatic 'quarantine' status for nodes with excessive consensus conflicts (5+), ignoring their votes in future consensus.
- **Zombie Task Scavenger:** Background process that automatically resets tasks claimed by peers that have been offline for >5 minutes.
- **Consensus Stress Testing:** New test suite `test_consensus_stress.py` verifying behavior under partitions and zero-reputation scenarios.
- **Conflict Visualization:** Dashboard now shows conflict counts (⚔) and prominent quarantine badges (🚫) on peer cards.
### Fixed
- **A2A Security Hardening:** Removed transmission of raw `A2A_SECRET` in HTTP headers; shifted to pure HMAC-SHA256 signature verification.
- **Session Cache Regression:** Fixed SQLAlchemy session cache issue in partition merge tests.
- **Consensus API:** Refactored `reach_consensus` to handle database sessions explicitly, fixing asynchronous race conditions during gossip sync.

## [0.7.10-beta] - 2026-04-29
### Added
- **Issue #12: Agent Capability Profiles + Scoped Pre-approval.**
- **Layer 1 Autonomy Primitives:** Introduced Capability Profiles for defining versioned, pattern-based tool/command permissions.
- **Scoped Grants:** Implemented time-bounded, revocable grants for specific workspaces to bypass per-task HITL prompts.
- **Governance Audit:** Added API endpoints for tracking full action history under specific grants (`/a2a/audit/grants/{id}`) and chronological workspace actions.
### Fixed
- **Deny Wins Globally:** Enforced absolute precedence of 'deny' patterns across all active grants in the `GovernanceEngine`.
- **Workspace Spoofing Protection:** Hardened task creation by extracting trusted workspace identity from HMAC handshake headers.
- **Bidding Regression:** Fixed duplicate code block and return logic in `heuristics.py`.
- **Maintenance:** Standardized all `datetime` usage to timezone-aware UTC across core modules and tests.

## [0.7.9-beta] - 2026-04-29
### Fixed
- **Issue #3:** Implemented honest error propagation from A2A Node to Medusa Bridge.
- **Issue #4:** Wired WebSocket push for real-time delivery of direct and broadcast messages.
- **Issue #5:** Signed bridge-to-A2A requests with HMAC-SHA256 handshake.
- **Issue #6:** Aligned documentation and server logs with WebSocket-only registration architecture.
- **Issue #7:** Fixed A2A stall sweeper by including 'running' status in the stall check.
- **Issue #8:** Fixed A2A dependency resolver stalls by allowing 'failed' dependencies to unblock tasks and ensuring parent status sync.
- **Issue #9:** Resolved workspace registration split-brain by merging `workspaceRegistry` (persistent) and `wsClients` (live) as unified sources of truth. Restored missing HTTP registration and messaging endpoints.

## [0.7.8-beta] - 2026-04-27
### Added
- **Chunk 25: NODE REPUTATION & DYNAMIC BIDDING THRESHOLDS** completed.
- **Node Reputation System:** Implemented `ReputationEngine` to track long-term peer reliability. Scores are boosted by completions and penalized by failures, stalls, and consensus disagreements.
- **Reputation-Aware Yielding:** `BiddingHeuristics` now factors in peer reputation during strategic yielding. Nodes avoid yielding to unreliable peers (reputation < 0.3).
- **Dynamic Bidding Thresholds:** Implemented swarm-health-based confidence adjustments. Nodes become more conservative and selective in bidding when global swarm success rate drops.
- **Consensus Dissent Tracking:** Reputation is now penalized for nodes providing minority results in consensus votes.

## [0.7.7-beta] - 2026-04-27
### Added
- **Chunk 24: TASK RESILIENCE & GLOBAL CONSENSUS REFINEMENT** completed.
- **Health-Based Bidding:** Updated `BiddingHeuristics` to incorporate real-time resource metrics (CPU, Memory). Nodes now intelligently penalize or auto-reject bids when over-taxed.
- **Work Stealing (Stalled Task Recovery):** Implemented `Task-Janitor` background service to detect stalled `claimed` tasks and reset them to `pending` for swarm recovery.
- **Automated Re-vote:** Refined `reach_consensus` with an automated cool-down and re-vote mechanism for handling split-vote conflicts.
- **Consensus Escalation:** Deadlocked tasks (3 failed re-votes) now automatically escalate to Human-in-the-Loop approval status.
- **Async Heuristics:** Migrated all bidding and strategy evaluation logic to asynchronous patterns for improved non-blocking performance.

## [0.7.6-beta] - 2026-04-26
### Added
- **Chunk 23: MESH HYGIENE & RESILIENCE** completed.
- **Snapshot Pruning:** Implemented automated pruning of performance snapshots older than 7 days to prevent database bloat.
- **Resource Health Telemetry:** Nodes now track and share real-time CPU, Memory, and Load metrics via the gossip protocol.
- **Enhanced Security Handshake:** Upgraded P2P authentication with HMAC-SHA256 signatures and timestamp-based replay protection.
- **Health-Aware Ledger:** Updated `PeerEntry` and `SyncResponse` to synchronize resource health across the mesh.

## [0.7.5-beta] - 2026-04-17
### Added
- **Chunk 22: ADVANCED LLM DECOMPOSITION** completed.
- **Enhanced Task Decomposition:** Replaced basic decomposition with advanced LLM-powered logic using Anthropic and OpenAI.
- **Priority-Aware Sub-tasks:** Sub-tasks now include AI-assigned priorities (1-10) for optimized swarm execution.
- **Resilient LLM Service:** Upgraded `LLMService` with multi-provider fallback, autonomous retries, and strict timeout handling.
- **Refined Medusa Persona:** Injected a superior, witty "Medusa" personality into all task descriptions and prompts.
- **Intelligent Dependency Linking:** Enhanced the `DecompositionEngine` to accurately link sub-tasks based on LLM-defined dependency indices.
- **Improved Fallback Rules:** Updated hardcoded decomposition rules with the new persona and priority metadata.

## [0.7.4-beta] - 2026-04-16
### Added
- **Chunk 21: HISTORICAL ANALYTICS** completed.
- **Performance Snapshots:** Implemented periodic snapshotting (every 60s) of local and global (mesh-wide) performance metrics.
- **Time-Series Database:** Added `performance_snapshots` table via Alembic to store historical success rates, latency, and load.
- **Historical API:** New `/a2a/performance/history` endpoint with support for node-specific or mesh-wide data retrieval.
- **Chart.js Integration:** Integrated Chart.js into the Switchboard dashboard for professional time-series visualization.
- **Mesh Performance Graphs:** Added real-time updating charts for Swarm Success Rate (%) and Mesh Average Latency (s) over the last 50 minutes.
- **Background Monitoring:** Dedicated `Performance-Monitor` supervised task for persistent metrics collection.

## [0.7.3-beta] - 2026-04-16
### Added
- **Chunk 20: DYNAMIC LOAD BALANCING** completed.
- **Load-Aware Bidding:** Nodes now factor in current "active load" (running + pending tasks) when evaluating tasks. Confidence is penalized and bid value increased as load grows to prevent over-commitment.
- **Dynamic Strategic Yield:** Refined yield logic to prioritize peers with lower current load, ensuring even work distribution across the mesh.
- **Swamped Decomposition:** Nodes automatically trigger task decomposition more aggressively when swamped (load > 3) to facilitate sub-task delegation and parallel processing.
- **Enhanced Gossip Protocol:** Strategy sharing now includes real-time load metrics, enabling swarm-wide load balancing awareness.
- **Performance Monitor Enhancement:** Added high-performance load tracking to calculate active task counts across running and pending states.
- **Bug Fix:** Resolved missing `time` import in A2A node execution engine.

## [0.7.2-beta] - 2026-04-16
### Added
- **Chunk 19: GLOBAL STRATEGY DASHBOARD** completed.
- **Swarm Intelligence Overview:** New dashboard component visualizing aggregate mesh success rates, average latency, and active strategies.
- **Integrated Peer Analytics:** Enhanced "Mesh Awareness" with detailed node cards showing success rates (%), avg latency (s), strategy types, and specialized skills.
- **Performance Visualization:** Color-coded status indicators for peer reliability and speed.
- **Hybrid UI Layout:** Combined granular node-specific data with high-level swarm health summaries for optimal transparency.

## [0.7.1-beta] - 2026-04-15
### Added
- **Chunk 18: SWARM PERFORMANCE METRICS** completed.
- **Autonomous Performance Tracking:** Nodes now track local execution success rates and latency per task type via `PerformanceMonitor`.
- **Performance-Aware Gossip:** Shared performance metrics integrated into ping/pong and sync protocols.
- **Refined Strategic Yield:** Enhanced `evaluate_with_swarm_intelligence` to factor in peer performance track records, applying bonuses for high success/low latency and penalties for poor reliability.
- **Database Evolution:** Added `performance` JSON field to `PeerEntry` with associated Alembic migrations.

## [0.7.0-beta] - 2026-04-12
### Changed
- **OFFICIAL PUBLIC BETA LAUNCH** 🚀
- Transitioned repository to Public Beta status.
- Added comprehensive `CONTRIBUTING.md` and `SECURITY.md`.
- Updated documentation for public community involvement.
- Refined `README.md` with public beta roadmap and status.

## [0.6.9-beta] - 2026-04-04
### Added
- **Chunk 17: COLLECTIVE STRATEGY SHARING** completed.
- **Dynamic Strategy Sharing:** Nodes now share their internal heuristics, bidding thresholds, and skills via `/a2a/gossip/strategy`.
- **Strategic Yield:** Implemented swarm-aware task evaluation where nodes intelligently yield tasks to better-qualified peers.
- **Enhanced Peer Tracking:** Updated `PeerEntry` to store and synchronize strategies across the gossip mesh.
- **Automatic Strategy Sync:** Integrated strategy sharing into ping/pong and ledger synchronization flows.

## [0.6.8-beta] - 2026-03-31
### Added
- **Chunk 16: DISTRIBUTED GOSSIP CONSENSUS** completed.
- **Multi-Node Result Reconciliation:** Implemented majority voting for task results to ensure swarm-wide agreement.
- **Redundant Execution Support:** Added `requires_consensus` and `min_votes` fields to tasks, allowing multiple nodes to verify results.
- **Consensus Status Tracking:** New states (`none`, `pending`, `achieved`, `conflict`) for transparent verification progress.
- **Yield Logic:** Nodes now intelligently abort non-consensus tasks if a superior claim is detected during execution.
- **Atomic Vote Merging:** Enhanced gossip protocol to handle concurrent result collection and deterministic winner selection.

## [0.6.7-beta] - 2026-03-31
### Added
- **Chunk 15: ADVANCED LLM DECOMPOSITION** completed.
- **Intelligent Task Splitting:** Replaced mock decomposition with actual LLM calls (Anthropic Claude/OpenAI GPT).
- **Multi-Provider Fallback:** Implemented `LLMService` in Python with automatic fallback between providers if one fails.
- **Snarky Personality Integration:** Specialized prompts ensure Medusa's "savage" personality is maintained in generated subtasks.
- **Dependency Resolution:** Subtasks now support complex dependency mapping derived directly from LLM reasoning.
- **Robust Fallback:** Maintained hardcoded rules as a safety net for offline or unconfigured environments.

## [0.6.6-beta] - 2026-03-31
### Added
- **Chunk 12: COLLECTIVE INTELLIGENCE (The Swarm)** completed.
- **Autonomous Swarm Intelligence:** Nodes now autonomously claim and execute tasks based on specialized skills using `BiddingHeuristics`.
- **Work Stealing & Consensus:** Implemented deterministic conflict resolution for multi-node task claims in `gossip.py`.
- **Multi-Node Verification:** Created `scripts/swarm_tester.py` for automated mesh testing across multiple A2A nodes.
- **Janitor System:** Automated hygiene for stale locks, temp files, and database "nuking" via Medusa CLI.
- **Learnings System:** Persistent, cross-session project knowledge base integrated into A2A and Prawduct layers.
- **DB Stability:** Fixed simultaneous database migrations for multi-node environments.

## [0.6.5-beta] - 2026-03-31
### Added
- **Chunk 11: GOVERNANCE BRIDGE** completed.
- **Prawduct Governance:** Implemented `PrawductManager` for automated session, chunk, and wrap management.
- **Medusa Prawduct CLI:** Added `medusa prawduct` command group (`start`, `stop`, `wrap`, `backlog`, `learn`).
- **A2A Task Execution:** Upgraded A2A node with `TaskExecutor` supporting real shell commands and MCP tool bridging.
- **Integrated Persistence:** Switched to `js-yaml` for managing `project-state.yaml`.

## [0.6.4-beta] - 2026-03-30
### Added
- **Dynamic Capability Discovery:** Nodes now advertise specialized "skills" (e.g., `skill:python_expert`) in their agent cards via `MEDUSA_SKILLS` configuration.
- **Collective Intelligence Heuristics:** Implemented `BiddingHeuristics` module for skill-based task evaluation and confidence scoring.
- **Mesh Awareness Dashboard:** Added "Mesh Awareness" panel to Switchboard for viewing discovered peers and their skills.
- **Enhanced Auction Visualizer:** Improved auction display with auto-polling and bidder skills/confidence visualization.
- **Medusa-A2A Mesh Bridge:** Added `/mesh/peers` endpoint to `medusa-server.js` for dashboard peer discovery.

## [0.6.3-beta] - 2026-03-27
### Added
- **Dynamic Capability Advertising:** A2A node now dynamically serves `agent-card.json` with capabilities derived from local MCP tools.
- **Dashboard Auction View:** Implemented "The Domain" dashboard interface for viewing active task auctions, placing manual bids, and resolving auctions.
- **Medusa-A2A Bridge Expansion:** Added server-side bridging for auction discovery, bidding, and resolution between Node.js Medusa and Python A2A nodes.
- **Bug Fix:** Fixed missing `readRequestBody` helper in `medusa-server.js` that caused POST request failures.

## [0.6.2-beta] - 2026-03-27
### Added
- **Task Execution Engine:** Implemented background execution service for processing pending A2A tasks.
- **Task Delegation:** Added `/tasks/delegate` endpoint for cross-node hand-off.
- **Persistence:** Upgraded SQLite ledger schema with task assignment, results, and execution metadata.
- **Gossip Stability:** Switched to asynchronous `httpx` and implemented "muted" error reporting to prevent log spam.
- **HTTPS Discovery:** Migrated TangleClaw PortHub communication to HTTPS with self-signed certificate support.

## [0.6.1-beta] - 2026-03-26
### Added
- **A2A Node Foundation:** Initialized Python/FastAPI environment in `src/a2a_node`.
- **Discovery Endpoint:** Implemented `/.well-known/agent-card.json` serving agent capabilities and A2A metadata.
- **JSON-RPC Endpoints:** Added `/a2a/tasks` and `/a2a/messages` for P2P coordination.
- **Port Management:** Integrated with TangleClaw PortHub for dynamic port registration (defaulting to 3200).
- **Project Structure:** Established modular FastAPI architecture with dedicated core, models, and API layers.
