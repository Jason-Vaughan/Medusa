# Contributing to Medusa

Thank you for helping improve Medusa. Community insight is valuable, and the
best way to contribute is to open a [GitHub Issue](https://github.com/Jason-Vaughan/Medusa/issues).
Please follow the [Code of Conduct](CODE_OF_CONDUCT.md) in every project space.

## Issue-First participation

We warmly welcome Issues that provide:

- bug reports with minimal reproducible examples;
- feature or codec proposals, including the problem and a suggested design;
- benchmark findings with the commands, inputs, and environment used; and
- documentation corrections or feedback.

Search existing Issues first, then open one with enough detail for the
maintainer to reproduce or evaluate the idea. Please discuss proposed designs
in the Issue before writing production code.

## How code changes are handled

Medusa is a security-sensitive, loopback-first multi-agent orchestration hub.
For that reason, production code changes are implemented and vetted directly
by the maintainer rather than merged from unsolicited third-party pull
requests. Unsolicited pull requests may be closed without merge; opening a
detailed Issue first is the most effective way to help a change ship.

When a community report, proposal, or investigation leads to a change, the
contributor will be credited in the commit and release notes. Forks and
independent experimentation are welcome under the [MIT License](LICENSE).

## Development setup

Medusa supports Node.js 20 or newer and Python 3.11. To reproduce an Issue,
evaluate a proposal, or experiment in a fork, clone the repository and install
the dependencies:

```bash
npm ci
python3.11 -m venv .venv
.venv/bin/python -m pip install -r src/a2a_node/requirements-dev.txt
```

Keep experiments focused on one Issue. Review the relevant Hub, codec, Signal
Gate, or A2A Node tests and preserve compatibility with the documented public
contracts.

## Code and documentation expectations

- Follow the existing JavaScript and Python style in the files you modify.
- Add JSDoc to new or changed public JavaScript functions, classes, and methods.
- Add or update tests for behavior changes, including failure and boundary cases.
- Update user-facing documentation when an API, configuration option, or workflow changes.
- Do not commit generated caches, credentials, personal filesystem paths, or private hostnames.

## Required checks

Run the same primary checks used by CI from the repository root:

```bash
npm ci && npm test
npm run benchmark:comms
```

Run the Python A2A Node tests with its package directory on `PYTHONPATH`:

```bash
pip install -r src/a2a_node/requirements-dev.txt
cd src/a2a_node
PYTHONPATH=. pytest tests/
```

The communication benchmark is deterministic and offline by default. Include
updated benchmark artifacts when a change intentionally affects codec results.

## Security invariants

- Services bind to `127.0.0.1` by default. Preserve Medusa's loopback-first
  behavior unless a maintainer-approved design explicitly changes it.
- HMAC authentication uses a 300-second validation window. Do not broaden or
  disable that window.
- Never include credentials, tokens, private hostnames, or unredacted logs in
  an Issue, fork, or patch.

Please describe any security or compatibility implications in the Issue so the
maintainer can evaluate them before implementation.

## Reporting bugs and security issues

Search the [Issue tracker](https://github.com/Jason-Vaughan/Medusa/issues)
before opening a bug report. Include a minimal reproduction, expected and
actual behavior, environment details, and relevant logs with secrets removed.

Do not report vulnerabilities or sensitive conduct matters in a public Issue.
Follow [SECURITY.md](SECURITY.md) and use the repository's private reporting
channel instead. For conduct concerns, follow the reporting guidance in the
[Code of Conduct](CODE_OF_CONDUCT.md).

<!-- BEGIN mirrored-security-rules
     MIRRORED from https://github.com/Jason-Vaughan/.github/blob/main/CONTRIBUTING.md
     Edit that file first, then update this copy. Do not let them diverge.
     These markers are load-bearing: a drift checker extracts exactly what lies between
     them, so do not remove, rename or reformat them. -->

## Security rules that apply to every repository

- **Clean-room review.** Pull requests from contributors we do not know are reviewed as raw text
  diffs. Maintainers do not check out your branch or run your code on their own machines. Where a
  repository runs CI on pull requests, those runs are sandboxed by GitHub with a read-only token and
  no access to repository secrets. If your logic is sound we re-implement it and credit you as the
  author.
- **Because we reconstruct it, your explanation is worth more than your code.** Describe the bug
  precisely and explain the approach; a clear description gets shipped, a large unexplained diff
  does not.
- **Scope.** One issue per pull request. A diff touching unrelated files is closed regardless of
  quality — from the outside, scope overrun and probing are indistinguishable.
- **Reviewable text only.** No binary files, and no generated, minified or vendored code. Source
  must contain no bidirectional control characters, no zero-width or invisible characters, and no
  non-ASCII homoglyphs standing in for ASCII in identifiers: those make a diff *render* differently
  from what it *executes* (Trojan Source, CVE-2021-42574), which defeats a text audit by
  construction. Ordinary Unicode in prose, comments and string literals is fine.
- **Security reports:** do not open a public issue. Open this repository's **Security** tab and
  choose **Report a vulnerability** — see the [security policy](../../security/policy).

Full contribution guide: https://github.com/Jason-Vaughan/.github/blob/main/CONTRIBUTING.md
<!-- END mirrored-security-rules -->
