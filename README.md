# Medusa

[![CI](https://github.com/Jason-Vaughan/Medusa/actions/workflows/ci.yml/badge.svg)](https://github.com/Jason-Vaughan/Medusa/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/Jason-Vaughan/Medusa)](https://github.com/Jason-Vaughan/Medusa/releases/tag/v1.4.1)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24882910.svg)](https://doi.org/10.5281/zenodo.24882910)

Medusa cuts multi-agent LLM wire token overhead 50%–69%, prevents local
reasoning-model timeouts, and keeps every exchange a deterministic,
human-readable audit trail — across heterogeneous fleets mixing proprietary
cloud models and local Ollama models. It is a Node.js Hub for HTTP/WebSocket
messaging, a pluggable 10-codec wire-serialization suite with a declarative
Signal Gate that picks the right codec automatically, and a Python FastAPI
agent-to-agent (A2A) service for signed task exchange, durable ledgers, and
mesh coordination.

In addition to standalone deployment, Medusa is embedded as the active
inter-agent message hub inside the TangleClaw multi-agent orchestration
environment, coordinating live multi-vendor engineering, code-review, and
benchmarking fleets across cloud and local models.

## Try it in 30 seconds (zero API keys)

Verify Medusa's wire-codec claims yourself before installing Python or setting
an `A2A_SECRET` — this runs fully offline against 490 scenario-codec
evaluations across all ten codecs:

```bash
git clone https://github.com/Jason-Vaughan/Medusa.git
cd Medusa && npm ci
npm run benchmark:comms
```

## Empirical benchmark highlights (v3.0.0)

**1,453 live multi-model calls** across **9 distinct LLMs** (3 frontier cloud models: Claude Sonnet 5, Codex GPT-5.6-Sol, Gemini 4 Neon; 6 local open-weight Ollama models: 14.8B--116.8B) + **490 deterministic offline evaluations** (**1,943 total evaluations**) across 10 fail-closed wire codecs and three experimental phases:

| Finding | Verified Result (v3.0.0) |
|---|---|
| Flat wire codecs (`typed-cmd-v1` / `blackboard-ref-v1`) | `-63.2%` / `-54.7%` visible tokens vs. prose (`p < 1e-4`), 100% strict compliance & adversarial trap detection; `positional-compact-v1` is opt-in (`-65.4%` tokens, `76.0%` strict on multi-schema open-weight tasks) |
| Wire-serialized JSON graphs (`graph-v1`) | `+212.8%` token overhead vs. prose (`p < 1e-4`), 0% accuracy gain; degrades to `40%` strict compliance on `gpt-oss:120b` |
| Reasoning-mode paradox & telemetry pitfall | On `gpt-oss:120b`, `positional-compact-v1` cuts visible tokens `65.3%` yet increases internal thinking tokens `+45.8%`. Explicit `think=false` on `qwen3.6:35b-a3b` genuinely eliminates hidden reasoning (`0/25 -> 30/30` strict, `8.9x` faster), whereas `format="json"` on `gpt-oss:120b` increases thinking tokens `+10.8%` and latency `+10.6%` while exposing an Ollama `eval_count` telemetry pitfall (`6.23x` apparent drop) |
| Hub-Compiled Graph scaling (`N=6..48`, `n=320`) | `80/80` (`100.0%` accuracy, `0.0%` FPR) at `O(1)` prompt cost (`327.9-337.6` tokens), beating `graph-v1` (`91.25%`, pooled McNemar `p=0.0156`) and prose (`88.75%`, `p=0.0039`) while compressing `N=48` wire bytes `85.2x`, prompt tokens `34.5x`, and latency `3.29x` |
| Stronger baselines & 4-hop indirect (`n=144`) | Under 10 keyword decoys, `bm25-top5` collapses to `0/4` recall; under 4-hop aliased chains, both `bm25-top5` and `regex-filter` collapse to `1/4` recall. Hub slicing maintains `8/8` (`100.0%` accuracy, `0/4` FPR) at `23.9x-29.5x` smaller prompts than `graph-v1` |
| External HotpotQA (`n=320`) & falsification boundary | Wins HotpotQA comparison questions (`85.1%` vs. `81.0%` F1 at `450.8` vs. `1,647-1,999` tokens, `100%` retention), but degrades when intermediate links are unindexed -- both on HotpotQA bridge questions (`71.4%` retention, `56.5%` vs. `72.8%` F1) and `R3` omitted `changes[]` metadata (`2/4` recall pure hub, `0/4` one-pass BM25 fallback) |
| Anonymized real production traces (`n=120`) | Cloud frontier: `12/12` (`100%`) accuracy on hub slicing (`129.3` wire tok) & BM25 (`226.5` wire tok). Local open-weight: `23/24` (`95.8%` acc, `12/12` defect recall, 1 FP) at `129.5` wire / `343.5` runtime prompt tokens (`18.5x` smaller runtime prompts than `graph-v1`), vs. `24/24` for `bm25-top5` on decoy-free logs |

![Medusa hybrid architecture and five-profile Rosetta Signal Gate dataflow](paper/fig-architecture.png)

![Phase 2-B Open-Weight Scaling: O(1) prompt cost and 100% accuracy across N=6..48 events](paper/fig8-phase2-scaling-curve.png)

![Phase 3-B Stronger Baselines (BM25, Regex), 4-Hop Indirect Chains, and Metadata Falsification](paper/fig10-phase3-baselines-falsification.png)

The full 15-page typeset empirical paper, all **12 sanitized verbatim JSONL logs (1,453 live calls)**, independent standard-library Python verifiers, and all 12 figures are archived on Zenodo:
- **Latest Release (v3.0.0):** **[10.5281/zenodo.24951076](https://doi.org/10.5281/zenodo.24951076)**
- **Permanent Concept DOI (always latest):** **[10.5281/zenodo.24882910](https://doi.org/10.5281/zenodo.24882910)**

See the offline [`BENCHMARK_REPORT.md`](benchmarks/agent-communication/results/BENCHMARK_REPORT.md)
for the deterministic 490-run scenario-codec results, the [software overview](paper/paper.md),
and [`CITATION.cff`](CITATION.cff) if you use Medusa in your own work.

## Architecture

Medusa has two cooperating runtimes:

- **Node.js Hub** — workspace registration, direct and broadcast messaging,
  store-and-forward queues, WebSocket delivery, and opt-in codec negotiation.
- **Python FastAPI A2A node** — HMAC-authenticated task and message exchange,
  persistence, peer coordination, and governance APIs.

Both services bind locally by default. Deployments that expose them beyond the
loopback interface should add authentication and transport security appropriate
to their environment.

## Installation

Requirements:

- Node.js 20 or newer
- Python 3.11

```bash
git clone https://github.com/Jason-Vaughan/Medusa.git
cd Medusa
npm ci

python3.11 -m venv .venv
.venv/bin/python -m pip install -r src/a2a_node/requirements-dev.txt
```

## Quick start

Set the shared secret used to sign A2A requests, then start the local stack:

```bash
export A2A_SECRET="replace-with-a-random-secret"
node bin/medusa.js medusa start
```

The default local endpoints are:

- Hub HTTP API: `http://127.0.0.1:3009`
- Hub WebSocket: `ws://127.0.0.1:3101`
- Dashboard: `http://127.0.0.1:8181`
- Primary A2A node: `http://127.0.0.1:3200`

Use a unique workspace ID when registering a client. See
[`WS_CONSUMER_CONTRACT.md`](WS_CONSUMER_CONTRACT.md) for the public WebSocket
frames and delivery lifecycle.

## Example usage

With the Hub running on its default loopback address, register two workspaces:

```bash
curl --fail-with-body -X POST http://127.0.0.1:3009/workspaces/register \
  -H 'Content-Type: application/json' \
  -d '{"workspaceId":"example-sender","name":"Example Sender","path":"/workspace/project/sender"}'

curl --fail-with-body -X POST http://127.0.0.1:3009/workspaces/register \
  -H 'Content-Type: application/json' \
  -d '{"workspaceId":"example-reviewer","name":"Example Reviewer","path":"/workspace/project/reviewer"}'
```

Send a canonical message through the automatic codec selector using the
`reasoning-safe` Signal Gate profile:

```bash
curl --fail-with-body -X POST http://127.0.0.1:3009/messages/direct \
  -H 'Content-Type: application/json' \
  -d '{
    "from":"example-sender",
    "to":"example-reviewer",
    "codec":"auto",
    "profile":"reasoning-safe",
    "canonicalMessage":{
      "kind":"task.ack",
      "from":"example-sender",
      "to":"example-reviewer",
      "status":"working",
      "summary":"Example task accepted"
    }
  }'
```

Inspect the running version and advertised codec capabilities:

```bash
curl --fail-with-body http://127.0.0.1:3009/version
```

The codec registry, Signal Gate router, and deterministic graph compiler can
also be used directly from Node.js:

```javascript
const { CodecRegistry } = require('./src/medusa/experiments/codecs');
const { SignalGateRouter } = require('./src/medusa/experiments/codecs/SignalGateRouter');
const { HubGraphCompiler } = require('./src/medusa/experiments/codecs/HubGraphCompiler');

const registry = new CodecRegistry();
console.log(registry.listCapabilities().map(({ id }) => id));

const router = new SignalGateRouter();
console.log(router.resolve({ profile: 'reasoning-safe' }));

const graph = new HubGraphCompiler();
const scope = { recipient: 'example-reviewer', sessionId: 'demo' };
graph.ingest({ id: 'change-1', changes: [{ type: 'file', file: 'src/app.js', note: 'update API' }] }, scope);
graph.ingest({ id: 'change-2', changes: [{ type: 'file', file: 'src/app.js', note: 'update tests' }] }, scope);
console.log(graph.compileConflictSlice({ type: 'file', key: 'src/app.js' }));
```

## Communication codecs

The `CodecRegistry` provides a common encode, decode, validate, and capability
contract. The integrated registry contains ten codecs:

1. `nl-baseline-v1`
2. `compact-json-v1`
3. `graph-v1`
4. `graph-delta-v1`
5. `typed-cmd-v1`
6. `tuple-table-v1`
7. `dict-intern-v1`
8. `json-patch-v1`
9. `blackboard-ref-v1`
10. `positional-compact-v1`

Five Rosetta profiles map workload needs to codec policy:
`stateless-cli`, `sprint-blackboard`, `reasoning-safe`, `audit-slice`, and the
opt-in `positional-compact`. Unknown or unsupported codecs fail safely, with a
human-readable fallback where the envelope provides one.

For audit-oriented traffic, the Hub can also compile canonical messages into a
deterministic `hub-compiled-graph` conflict slice without adding another wire
codec to the registry.

## Offline benchmark

The benchmark exercises the registered codecs across ten multi-turn scenarios
and writes reproducible Markdown and JSON results. Its default mode is fully
offline and makes no model-server requests.

```bash
npm run benchmark:comms
```

The live-model adapter is optional. When explicitly enabled, its Ollama-compatible
endpoint defaults to `http://127.0.0.1:11434` and can be overridden with
`OLLAMA_ENDPOINT`.

## Tests

505 Node.js Jest tests across 22 suites, plus 153 Python `pytest` tests. Run
the Node.js suite and offline benchmark from the repository root:

```bash
npm test
npm run benchmark:comms
```

Run the Python suite after installing its requirements:

```bash
.venv/bin/python -m pip install -r src/a2a_node/requirements-dev.txt
cd src/a2a_node
PYTHONPATH=. ../../.venv/bin/pytest tests/
```

CI runs the same checks on pushes and pull requests to `main` using Node.js 20
and Python 3.11.

## Community & benchmark reports

Running Medusa against a local model we haven't benchmarked yet (e.g.
`deepseek-r1`, `gemma3`, `llama3.3`)? Share your findings or ask questions in
[GitHub Discussions](https://github.com/Jason-Vaughan/Medusa/discussions).
To propose a new codec or benchmark scenario, or to report a bug, please open
an [issue](https://github.com/Jason-Vaughan/Medusa/issues) first — see
[`CONTRIBUTING.md`](CONTRIBUTING.md) for the issue-first policy.

## Contributing

Please read [`CONTRIBUTING.md`](CONTRIBUTING.md) and the
[`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) before opening a pull request. Report
bugs through the [issue tracker](https://github.com/Jason-Vaughan/Medusa/issues)
and security issues through the process in [`SECURITY.md`](SECURITY.md).

## License

Medusa is released under the [MIT License](LICENSE).
