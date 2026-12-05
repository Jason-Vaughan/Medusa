# Medusa

[![CI](https://github.com/Jason-Vaughan/Medusa/actions/workflows/ci.yml/badge.svg)](https://github.com/Jason-Vaughan/Medusa/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Medusa is a local-first coordination system for independent AI workspaces. It
combines a Node.js Hub for HTTP and WebSocket messaging with a Python FastAPI
agent-to-agent (A2A) service for signed task exchange, durable ledgers, and mesh
coordination.

The repository also contains a reproducible communication benchmark and a
pluggable `CodecRegistry` for studying compact, auditable representations of
agent messages.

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
.venv/bin/python -m pip install -r src/a2a_node/requirements.txt
.venv/bin/python -m pip install alembic pytest pytest-asyncio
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

Run the Node.js suite and offline benchmark from the repository root:

```bash
npm test
npm run benchmark:comms
```

Run the Python suite after installing its requirements:

```bash
cd src/a2a_node
PYTHONPATH=. ../../.venv/bin/pytest tests/
```

CI runs the same checks on pushes and pull requests to `main` using Node.js 20
and Python 3.11.

## Contributing

Please read [`CONTRIBUTING.md`](CONTRIBUTING.md) and the
[`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) before opening a pull request. Report
bugs through the [issue tracker](https://github.com/Jason-Vaughan/Medusa/issues)
and security issues through the process in [`SECURITY.md`](SECURITY.md).

## License

Medusa is released under the [MIT License](LICENSE).
