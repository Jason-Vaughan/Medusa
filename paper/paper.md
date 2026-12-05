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

Multi-agent software systems built on large language models (LLMs) routinely coordinate through verbose English prose or ad-hoc JSON blobs. Although natural language is convenient for human readers, prose carries substantial serialization overhead across repeated task handoffs, code reviews, and state synchronizations, inflating token budgets and wall-clock latency while obscuring structured invariants. **Medusa** is an open-source, MIT-licensed multi-agent communication hub, pluggable wire-codec suite, and deterministic protocol benchmark harness built for heterogeneous fleets mixing proprietary cloud models and local open-weight models.

Medusa provides a 10-codec `CodecRegistry`, an empirically calibrated five-profile **Rosetta Signal Gate** (`SignalGateRouter`) that selects the wire format suited to each sender-receiver pair and workflow type, and a deterministic **Hub-Compiled Graph** engine (`HubGraphCompiler`) that tracks cross-agent dependencies server-side at zero LLM token cost. While agents exchange compact, fail-closed structured payloads over the wire, Medusa materializes deterministic `humanAuditText` server-side so human operators retain full observability without paying prose-token overhead.

# Statement of need

Researchers and engineers operating multi-agent LLM fleets encounter three practical barriers that existing frameworks leave unresolved:

1. **Unmeasured wire inefficiency:** Multi-agent pipelines repeatedly transmit repository metadata, file scopes, test statuses, and safety constraints in unstructured prose. Without a controlled benchmark spanning flat, stateful, and graph representations, teams often adopt JSON knowledge graphs that increase token usage above plain English.
2. **Heterogeneous model sensitivity and hidden reasoning overhead:** Modern fleets pair cloud frontier models with local open-weight models across varying parameter scales and reasoning modes. Formats that work cleanly on non-thinking instruction models can trigger severe internal "thinking token" overhead, output-cap timeouts, or hallucinated checksums on reasoning-enabled models unless the transport layer adapts routing and decoding hints per peer capability.
3. **Auditability versus compression:** Removing prose from agent-to-agent messages raises safety and debugging concerns. Operators require a transport boundary that enforces strict schema validation, preserves invariants, and logs readable audit trails deterministically without requiring LLMs to write English prose on every hop.

Medusa resolves all three gaps by pairing a live hybrid message hub with a zero-API-key deterministic benchmark (`npm run benchmark:comms`) and live multi-model evaluation harness.

# State of the field

Existing open-source multi-agent tools fall into four adjacent areas, none of which provide a pluggable, policy-routed wire-serialization hub for heterogeneous text-interface LLM fleets:

- **Classical agent-based modeling libraries** such as **Mesa 3** [@terHoeven2025] and **Agents.jl** [@Datseris2022] target discrete numerical and spatial simulations rather than HTTP/WebSocket LLM coordination, subword token budgeting, or schema-validated wire codecs.
- **LLM orchestration frameworks** such as **AutoGen** [@Wu2023] manage multi-agent conversations and tool workflows, but default to natural-language chat histories and do not provide pluggable wire codecs, stateful delta verification, or per-model protocol gating.
- **Protocol benchmarks and routers** such as **ProtocolBench** and **ProtocolRouter** [@Du2025] compare high-level ecosystem protocols (e.g., MCP, A2A, ACP). Medusa is complementary: it standardizes and benchmarks the *intra-message payload serialization layer* across ten deterministic codecs with runtime Hub negotiation.
- **Continuous latent-space communication** methods such as **Coconut** [@Hao2024] and **LatentMAS** [@Zou2025] pass hidden-state vectors directly between models, requiring shared open weights and compatible hidden dimensions; they cannot operate across closed frontier APIs or mixed-architecture fleets where Medusa operates over standard text transports.

Rather than retrofitting a prose-centric conversation framework, Medusa was built around a canonical structured envelope (`BaseCodec`), fail-closed decoding, and Hub-mediated codec negotiation—evaluating standard formats like RFC 6902 JSON Patch [@Bryan2013] alongside flat CLI, tuple, dictionary-interned, blackboard-reference, and graph codecs.

# Software design

Medusa employs an intentional **hybrid Node.js and Python architecture** separating async transport orchestration from model execution:

- **Medusa Hub & Codec Suite (`src/medusa/`, Node.js):** An asynchronous HTTP/WebSocket broker (`medusa-server.js`) and client (`MedusaClient.js`) hosting the 10-codec `CodecRegistry`, `SignalGateRouter`, `HubGraphCompiler`, deterministic BPE-style `TokenEstimator`, and `WS_CONSUMER_CONTRACT.md` parity tests. Listeners bind strictly to loopback (`127.0.0.1`) by default, direct sends support idempotency keys via read-only previews (`previewSignalGateCodec`) prior to state commits (`commitSignalGateCodec`), and optional HMAC signatures enforce a 300-second replay window.
- **A2A Agent Execution Nodes (`src/a2a_node/`, Python / FastAPI):** FastAPI agent runtime, supervisor, and LLM adapters where the Python AI ecosystem lives. Both runtimes are tested together on every pull request in GitHub Actions CI (`npm test` and `pytest`).

### Ten-Codec Registry and Five-Profile Rosetta Signal Gate

All ten codecs implement uniform `encode()`, fail-closed `decode()`, and `renderHumanAuditText()` contracts over canonical messages (`task.assign`, `task.ack`, `review.findings`, `state.update`, `decision.verdict`, `audit.conflict`). The registry covers natural language (`nl-baseline-v1`), minimal JSON (`compact-json-v1`), flat CLI commands (`typed-cmd-v1`), pipe-delimited rows (`tuple-table-v1`), session symbol interning (`dict-intern-v1`), RFC 6902 state diffs (`json-patch-v1`), shared-store artifact references (`blackboard-ref-v1`), wire graphs (`graph-v1`, `graph-delta-v1`), and an escaped 17-column positional tuple format (`positional-compact-v1`) formalized from emergent AI-shorthand trials.

`SignalGateRouter` maps peer capabilities and thread context onto five declarative profiles exposed on `GET /version` and `GET /health`:

1. **`stateless-cli` (default):** Selects `typed-cmd-v1` for general frontier and non-thinking open-weight hops.
2. **`sprint-blackboard`:** Selects `blackboard-ref-v1` on multi-turn shared-state threads (turn count $\ge 3$).
3. **`reasoning-safe`:** Selects `compact-json-v1` with advisory metadata (`{ format: "json", think: false }`) when either peer advertises `reasoningModel: true`.
4. **`audit-slice`:** Runs `HubGraphCompiler` (per-recipient isolated, zero LLM tokens) inside the Hub to project a compact one-line transitive conflict slice.
5. **`positional-compact` (opt-in):** Selects `positional-compact-v1` when explicitly requested or when both peers advertise `positionalOptIn: true`.

Peers without codec advertisements transparently receive plain text (`nl-baseline-v1`), preserving backward compatibility.

# Research impact statement

Medusa includes an offline deterministic benchmark (`npm run benchmark:comms`, 441 scenario-codec evaluations with zero API keys) and automated CI verifying **483 Node.js Jest tests (20 suites)** and **153 Python `pytest` tests**.

To calibrate the Signal Gate empirically, we executed **314 live multi-model evaluations** across nine LLMs—three frontier cloud models (Claude Sonnet 5, Codex GPT-5.6-Sol, Gemini 4 Neon) and six local open-weight models (14.8B–116.8B)—covering all ten codecs, 10-turn rotating sprints, zero-shot adversarial audits, emergent shorthand, reasoning-mode ablations, and three-hop conflict detection:

- **Flat codecs outperform prose and wire graphs:** Across all three frontier models (\autoref{fig:codecs}), flat codecs (`typed-cmd-v1`, `blackboard-ref-v1`, `tuple-table-v1`) cut wire tokens 50%–64% below prose with 100% strict decode and 100% trap detection, whereas wire graphs inflated cost +7% (`graph-delta-v1`) to +225% (`graph-v1`) with zero accuracy lift. Over a 10-turn sprint, `blackboard-ref-v1` achieved the lowest cumulative cost (1,559 tokens, -63.2% vs. prose) while `graph-delta-v1` remained +34.4% worse than prose.
- **Hub-compiled graphs beat wire graphs 48.6×:** On a 12-event, three-hop transitive conflict audit (\autoref{fig:hubgraph}), every model achieved 100% (3/3) causal hop accuracy across all formats, proving raw wire graphs (5,882 input tokens) add no reasoning benefit. Compiling the graph inside `HubGraphCompiler` reduced input context to 121 tokens (-95.9% vs. prose; 48.6× smaller than `graph-v1`) and accelerated Claude turnaround 2.35× (48.6s to 20.6s).
- **Emergent shorthand validates `positional-compact-v1`:** Told to ignore human readability on a 14-field payload, 9/9 live model pairs achieved 100% lossless reconstruction and independently converged on flat positional pipe tuples (132–137 tokens)—never graphs. Formalizing this format as `positional-compact-v1` achieved 12/12 (100%) strict live pass across all nine models at 128–136 wire tokens (-67% to -69% vs. prose).
- **Hidden reasoning tokens dominate open-weight cost:** Five non-thinking open-weight models (14.8B–80B) matched frontier 9/9 strict compliance with zero hidden tokens, whereas `think: true` collapsed to 0/5 via 1,800-token timeouts and `gpt-oss:120b` incurred 3.4×–4.6× hidden reasoning overhead unless constrained with `format: "json"`.

![Wire token cost across nine Medusa codecs on three frontier models for W1 handoff and W4 three-trap review (54 live turns; 100% strict decode and 100% trap detection). Flat codecs cut tokens 50%–64% below prose, whereas wire graphs inflate cost +7% to +225% with zero lift.\label{fig:codecs}](fig1-9codecs-3frontier.png)

![Three-hop transitive conflict stress test across 12 noisy sprint events audited by three frontier models (12/12 HOLD, 3/3 causal hops). Hub-compiled graph projection reduces auditor context from 5,882 tokens (wire graph-v1) and 2,974 (prose) to 121 tokens (48.6× smaller) and speeds up Claude 2.35×.\label{fig:hubgraph}](fig5-expD-hub-compiled-graph.png)

Full per-model tables, six figures, and verbatim JSONL audit logs are archived in the companion empirical report and dataset [@Vaughan2026Zenodo].

# AI usage disclosure

Generative AI assistants were used during software development and manuscript preparation under continuous human supervision. **Claude Sonnet 5** (Anthropic), **Codex GPT-5.6-Sol** (OpenAI), and **Gemini 4 Neon** (Google, via Antigravity) assisted with codec implementation, Jest and `pytest` tests, automated code review, benchmark runner scaffolding, and manuscript drafting. Local open-weight models (`qwen2.5:14b`, `qwen2.5:32b`, `qwen3.6:35b-a3b`, `qwen3-coder-next:80b`, `gpt-oss:120b`) served strictly as experimental benchmark subjects. The human author (Jason Vaughan) conceived the project and hypotheses, directed all architecture and routing decisions, reviewed all code changes, verified every reported statistic against verbatim JSONL logs and CI runs, and assumes full responsibility for the software and manuscript.

# Acknowledgements

The author thanks the maintainers of Node.js, FastAPI, Jest, pytest, and Ollama, and the open-weight model teams whose public releases enabled reproducible local evaluation without cloud API barriers.

# References
