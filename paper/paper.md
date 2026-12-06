---
title: 'Medusa: A Policy-Driven Multi-Agent Hub and Pluggable Wire-Codec Suite for Heterogeneous LLM Fleets'
tags:
  - Node.js
  - Python
  - multi-agent systems
  - large language models
  - agent-to-agent communication
  - wire protocols
  - benchmarking
authors:
  - name: Jason Vaughan
    orcid: 0009-0005-0467-6475
    corresponding: true
    affiliation: 1
affiliations:
  - name: Independent Researcher
    index: 1
date: 05 December 2026
bibliography: paper.bib
---

# Summary

Multi-agent software systems built on large language models (LLMs) routinely coordinate by exchanging verbose English prose or ad-hoc JSON blobs. Although natural language is convenient for human readers, prose carries substantial serialization overhead across repeated task handoffs, code reviews, and state synchronizations, inflating token budgets and wall-clock latency while obscuring structured invariants. **Medusa** is an open-source, MIT-licensed multi-agent communication hub, pluggable wire-codec suite, and deterministic protocol benchmark harness built for heterogeneous fleets mixing proprietary cloud models and local open-weight models.

Medusa provides a 10-codec `CodecRegistry`, an empirically calibrated five-profile **Rosetta Signal Gate** (`SignalGateRouter`) that automatically selects the wire format best suited to each sender-receiver pair and workflow type, and a deterministic **Hub-Compiled Graph** engine (`HubGraphCompiler`) that tracks cross-agent dependencies server-side at zero LLM token cost. While agents exchange compact, fail-closed structured payloads over the wire, Medusa materializes deterministic `humanAuditText` server-side so human operators retain full observability without paying prose-token overhead.

# Statement of need

Researchers and engineers operating multi-agent LLM fleets encounter three practical barriers that existing frameworks leave unresolved:

1. **Unmeasured wire inefficiency:** Multi-agent pipelines repeatedly transmit repository metadata, file scopes, test statuses, and safety constraints in unstructured prose. Without a controlled benchmark spanning flat, stateful, and graph representations, teams often adopt JSON knowledge graphs that increase token usage above plain English.
2. **Heterogeneous model sensitivity and hidden reasoning overhead:** Modern fleets pair cloud frontier models with local open-weight models across varying parameter scales and reasoning modes. Formats that work cleanly on non-thinking instruction models can trigger severe internal "thinking token" overhead, output-cap timeouts, or hallucinated checksums on reasoning-enabled models unless the transport layer adapts routing and decoding hints per peer capability.
3. **Auditability versus compression:** Removing prose from agent-to-agent messages raises safety and debugging concerns. Operators require a transport boundary that enforces strict schema validation, preserves invariants, and logs readable audit trails deterministically without requiring LLMs to write English prose on every hop.

Medusa resolves all three gaps by pairing a live hybrid message hub with a zero-API-key deterministic benchmark (`npm run benchmark:comms`) and live multi-model evaluation harness.

# State of the field

Existing open-source multi-agent tools fall into four adjacent areas, none of which provide a pluggable, policy-routed wire-serialization hub for heterogeneous text-interface LLM fleets:

- **Classical agent-based modeling libraries** such as **Mesa 3** [@terHoeven2025] and **Agents.jl** [@Datseris2022] target discrete numerical and spatial simulations rather than HTTP/WebSocket LLM coordination, subword token budgeting, or schema-validated wire codecs.
- **LLM orchestration frameworks** such as **AutoGen** [@Wu2023], along with graph- and role-based workflow libraries such as LangGraph and CrewAI, manage multi-agent conversations and tool calls, yet couple their state abstractions tightly to natural-language chat histories rather than pluggable, contract-validated wire codecs or Hub-side graph compilation.
- **Protocol benchmarks and routers** such as **ProtocolBench** and **ProtocolRouter** [@Du2025] evaluate high-level ecosystem protocols (such as MCP, A2A, and ACP). Medusa is complementary: it standardizes and benchmarks the *intra-message payload serialization layer* across ten deterministic codecs with runtime Hub negotiation.
- **Continuous latent-space communication** methods such as **Coconut** [@Hao2024] and **LatentMAS** [@Zou2025] pass hidden-state vectors directly between models, requiring shared open weights and compatible hidden dimensions; they cannot operate across closed frontier APIs or mixed-architecture fleets where Medusa operates over standard text transports.

Contributing a fail-closed codec negotiation and Hub-compiled graph layer into prose-centric orchestration frameworks would require rewriting their core message-history abstractions. Medusa was instead built around a canonical structured envelope (`BaseCodec`), strict wire decoding, and Hub-mediated codec negotiation—evaluating standard formats such as RFC 6902 JSON Patch [@Bryan2013] alongside flat CLI, tuple, dictionary-interned, blackboard-reference, positional, and graph codecs.

# Software design

Medusa uses an intentional **hybrid Node.js and Python architecture** (\autoref{fig:arch}) separating asynchronous transport orchestration from model execution:

- **Medusa Hub & Codec Suite (`src/medusa/`, Node.js):** An asynchronous HTTP/WebSocket broker (`medusa-server.js`) and client (`MedusaClient.js`) hosting the 10-codec `CodecRegistry`, `SignalGateRouter`, `HubGraphCompiler`, deterministic BPE-style `TokenEstimator`, and `WS_CONSUMER_CONTRACT.md` parity tests. Listeners bind strictly to loopback (`127.0.0.1`) by default, and optional HMAC-SHA256 signatures enforce a 300-second replay window.
- **A2A Agent Execution Nodes (`src/a2a_node/`, Python / FastAPI):** FastAPI agent runtime, supervisor, and LLM adapters integrating directly with the Python machine-learning ecosystem. Both runtimes are validated together in GitHub Actions CI (`npm test` and `pytest`).

### Extensible Codec Contract and Safe Hub State Management

Every codec subclasses `BaseCodec` and implements three deterministic methods—`encode()`, fail-closed `decode()`, and `renderHumanAuditText()`—over canonical messages (`task.assign`, `task.ack`, `review.findings`, `state.update`, `decision.verdict`, `audit.conflict`). Extending Medusa with a custom protocol requires only registering a new `BaseCodec` subclass in `CodecRegistry`, which automatically enrolls it in Hub negotiation and the benchmark harness. The ten built-in codecs cover natural language (`nl-baseline-v1`), minimal JSON (`compact-json-v1`), flat CLI commands (`typed-cmd-v1`), pipe-delimited rows (`tuple-table-v1`), session symbol interning (`dict-intern-v1`), RFC 6902 state diffs (`json-patch-v1`), shared-store artifact references (`blackboard-ref-v1`), wire graphs (`graph-v1`, `graph-delta-v1`), and an escaped 17-column positional tuple format (`positional-compact-v1`) with strict column-count and escape-sequence validation.

Two architectural safeguards prevent state corruption during multi-agent retries and concurrent workflows:

- **Read-only preview before commit:** Direct sends (`POST /messages/direct`) split Signal Gate routing into a side-effect-free `previewSignalGateCodec()` phase (cloning per-recipient `HubGraphCompiler` state via `clone()`) executed during idempotency and recipient-match (`recipientsMatch`) checks, followed by `commitSignalGateCodec()` only after validation passes. Retries with the same `idempotencyKey` therefore replay cleanly without advancing turn counters or double-ingesting graph events.
- **Declarative five-profile Rosetta Signal Gate:** `SignalGateRouter` maps registered peer metadata (`POST /workspaces/register`) and thread context onto five profiles advertised via `GET /version` and `GET /health`: `stateless-cli` (`typed-cmd-v1`, default), `sprint-blackboard` (`blackboard-ref-v1` when thread turns $\ge 3$), `reasoning-safe` (`compact-json-v1` plus `{ format: "json", think: false }` advisory metadata when either peer sets `reasoningModel: true`), `audit-slice` (`HubGraphCompiler` deterministic one-line conflict projection, per-recipient isolated), and opt-in `positional-compact` (`positional-compact-v1`). Peers without codec support silently receive plain text (`nl-baseline-v1`).

![Medusa hybrid architecture and five-profile Rosetta Signal Gate dataflow. Heterogeneous cloud and local Python FastAPI agents register capabilities once; the Node.js Medusa Hub validates sends via read-only idempotency previews, routes each message through the optimal wire codec or deterministic Hub-compiled graph slice, and materializes human-readable audit trails at zero LLM token cost.\label{fig:arch}](fig-architecture.png)

# Research impact statement

Medusa delivers immediate, verifiable utility for multi-agent researchers and systems engineers through a zero-API-key deterministic benchmark (`npm run benchmark:comms`, executing **490 scenario-codec evaluations** across all ten codecs) and continuous integration verifying **485 Node.js Jest tests (21 suites)** alongside **153 Python `pytest` tests**. In addition to standalone deployment, Medusa is embedded as the active inter-agent message hub inside the TangleClaw multi-agent orchestration environment, coordinating live multi-vendor engineering, code-review, and benchmarking fleets across cloud and local models.

To calibrate the Signal Gate defaults empirically, we conducted **314 live multi-model evaluations** across nine LLMs—three frontier cloud models (Claude Sonnet 5, Codex GPT-5.6-Sol, Gemini 4 Neon) and six local open-weight models (14.8B–116.8B parameters)—spanning all ten codecs, 10-turn rotating sprints, zero-shot adversarial audits, emergent shorthand, reasoning-mode ablations, and three-hop transitive conflict audits. Full per-model tables, six figures, and sanitized verbatim JSONL logs are archived in the companion empirical report [@Vaughan2026Zenodo]; four findings directly govern Medusa's defaults:

1. **Flat codecs beat prose and wire graphs:** Across all frontier models, flat formats (`typed-cmd-v1`, `blackboard-ref-v1`) cut wire tokens 50%–64% below prose at 100% strict compliance and 100% adversarial trap detection, whereas wire graphs inflated cost +7% to +225% (+34.4% over 10-turn sprints) with zero accuracy gain.
2. **Hub-compiled graphs outperform wire graphs $48.6\times$:** On a 12-event, three-hop transitive conflict audit (\autoref{fig:hubgraph}), every model achieved 100% (3/3) causal hop accuracy regardless of wire format; compiling the graph inside `HubGraphCompiler` collapsed auditor input context from 5,882 tokens (`graph-v1`) and 2,974 tokens (prose) to 121 tokens (-95.9% vs. prose) while speeding Claude turnaround $2.35\times$.
3. **Emergent shorthand validates `positional-compact-v1`:** Unconstrained model pairs (9/9) independently converged on flat positional pipe tuples (132–137 tokens, 100% lossless)—never graphs—and our formalized `positional-compact-v1` passed 12/12 (100%) live validation calls across all nine models (-67% to -69% vs. prose). Because its fixed 17-column schema intentionally projects core coordination fields and omits extended scenario-only metadata (`86.41%` offline preservation with zero lost constraints), Medusa exposes it strictly as an opt-in profile.
4. **Reasoning modes require explicit gating:** Five non-thinking open-weight models (14.8B–80B) matched frontier 9/9 compliance with zero hidden tokens, whereas `think: true` collapsed to 0/5 via 1,800-token timeouts and `gpt-oss:120b` incurred $3.4\times$–$4.6\times$ hidden reasoning overhead unless constrained with `format: "json"`.

![Three-hop transitive conflict stress test across 12 noisy sprint events audited by three frontier models (12/12 HOLD, 3/3 causal hops). Deterministic Hub-compiled graph projection (HubGraphCompiler) reduces auditor context from 5,882 tokens (wire graph-v1) and 2,974 (prose) to 121 tokens (48.6x smaller) and accelerates Claude turnaround 2.35x.\label{fig:hubgraph}](fig5-expD-hub-compiled-graph.png)

# AI usage disclosure

Generative AI assistants were used during software development and manuscript preparation under continuous human supervision. **Claude Sonnet 5** (Anthropic), **Codex GPT-5.6-Sol** (OpenAI), and **Gemini 4 Neon** (Google, via Antigravity) assisted with codec implementation, Jest and `pytest` tests, automated code review, benchmark scaffolding, and manuscript drafting. Local open-weight models (`qwen2.5:14b`, `qwen2.5:32b`, `qwen3.6:35b-a3b`, `qwen3-coder-next:80b`, `gpt-oss:120b`) served strictly as experimental benchmark subjects. The human author (Jason Vaughan) conceived the project and hypotheses, directed all architecture and routing decisions, reviewed all code changes, verified every reported metric against verbatim JSONL logs and CI runs, and assumes full responsibility for the software and manuscript.

# Acknowledgements

The author thanks the maintainers of Node.js, FastAPI, Jest, pytest, and Ollama, and the open-weight model teams whose public releases enabled reproducible local evaluation without cloud API barriers.

# References
