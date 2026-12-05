# Medusa Project File Reference

This reference highlights the maintained entry points and developer-facing
areas of the repository. Use `README.md` for setup and runnable examples.

## Applications

| Path | Purpose |
|---|---|
| `bin/medusa.js` | Main command-line entry point |
| `src/medusa/medusa-server.js` | Node.js HTTP and WebSocket coordination Hub |
| `src/medusa/client/MedusaClient.js` | Programmatic Hub client |
| `src/medusa/medusa-mcp-server.js` | Model Context Protocol integration |
| `src/a2a_node/main.py` | Python FastAPI A2A Node entry point |
| `src/a2a_node/app/` | A2A routes, models, persistence, and coordination logic |

## Communication policy and codecs

| Path | Purpose |
|---|---|
| `src/medusa/experiments/codecs/CodecRegistry.js` | Ten-codec runtime registry and negotiation layer |
| `src/medusa/experiments/codecs/SignalGateRouter.js` | Five-profile Rosetta Signal Gate |
| `src/medusa/experiments/codecs/HubGraphCompiler.js` | Deterministic audit conflict-slice compiler |
| `WS_CONSUMER_CONTRACT.md` | Public WebSocket frames and delivery lifecycle |
| `benchmarks/agent-communication/` | Offline codec benchmark and generated results |

## Configuration and quality checks

| Path | Purpose |
|---|---|
| `package.json` | Node.js metadata, dependencies, and scripts |
| `src/a2a_node/requirements.txt` | Python runtime dependencies |
| `src/a2a_node/requirements-dev.txt` | Python runtime and test dependencies |
| `.github/workflows/ci.yml` | Node.js and Python continuous integration |
| `.husky/pre-commit` | Local pre-commit verification |

## Documentation

| Path | Purpose |
|---|---|
| `README.md` | Architecture, setup, examples, and test commands |
| `CONTRIBUTING.md` | Contribution workflow and quality expectations |
| `CODE_OF_CONDUCT.md` | Community standards and confidential reporting |
| `SECURITY.md` | Vulnerability reporting policy |
| `MEDUSA_ARCHITECTURE.md` | Extended system architecture reference |
| `LICENSE` | MIT license |
