# Medusa

[![CI](https://github.com/Jason-Vaughan/Medusa/actions/workflows/ci.yml/badge.svg)](https://github.com/Jason-Vaughan/Medusa/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/Jason-Vaughan/Medusa)](https://github.com/Jason-Vaughan/Medusa/releases/tag/v1.4.1)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24882911.svg)](https://doi.org/10.5281/zenodo.24882911)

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

## Empirical benchmark highlights

9 LLMs × 10 codecs, 314 live multi-model calls + 490 offline scenario-codec
evaluations — three frontier cloud models (Claude Sonnet 5, Codex GPT-5.6-Sol,
Gemini 4 Neon) and six local open-weight Ollama models (14.8B–116.8B):

| Finding | Result |
|---|---|
| Flat codecs (`typed-cmd-v1` stateless / `blackboard-ref-v1` 10-turn sprint) | -50% to -64% wire tokens vs. prose, 100% strict compliance & adversarial trap detection |
| Wire-serialized JSON graphs (`graph-v1` / `graph-delta-v1`) | +7% to +225% token overhead (+34.4% over 10-turn sprints), 0% accuracy gain |
| Hub-Compiled Graph (`HubGraphCompiler`) | 48.6x smaller auditor context (121 vs. 5,882 wire-graph / 2,974 prose tokens), 100% (3/3) causal hop accuracy, 2.35x faster Claude turnaround |
| Reasoning-mode gating (`reasoning-safe`) | 5 non-thinking local Ollama models (14.8B–80B) matched frontier 100% compliance; `think:true` collapsed to 0/5 via 1,800-token timeouts, and `gpt-oss:120b` incurred 3.4x–4.6x hidden token tax until constrained with `format:"json"` |
| Positional compact opt-in (`positional-compact-v1`) | 12/12 (100%) live pass across all 9 models (-67% to -69% vs. prose) |

![Medusa hybrid architecture and five-profile Rosetta Signal Gate dataflow](paper/fig-architecture.png)

![Hub-Compiled Graph vs. wire graphs: 48.6x context compression on a three-hop conflict audit](paper/fig5-expD-hub-compiled-graph.png)

Full per-model tables, six figures, and six sanitized verbatim JSONL call logs
are archived in the companion empirical report and dataset on Zenodo:
**[10.5281/zenodo.24882911](https://doi.org/10.5281/zenodo.24882911)**. See the
offline [`BENCHMARK_REPORT.md`](benchmarks/agent-communication/results/BENCHMARK_REPORT.md)
for the deterministic scenario-codec results, the [JOSS paper](paper/paper.md)
for the full writeup, and [`CITATION.cff`](CITATION.cff) if you use Medusa in
your own work.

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
