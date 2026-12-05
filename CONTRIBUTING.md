# Contributing to Medusa

Thank you for helping improve Medusa. Contributions of all sizes are welcome,
including bug reports, documentation corrections, tests, benchmark improvements,
and focused code changes. Please follow the [Code of Conduct](CODE_OF_CONDUCT.md)
in every project space.

## Development setup

Medusa supports Node.js 20 or newer and Python 3.11. Fork the repository, clone
your fork, and create a branch from the latest `main` before installing the
dependencies:

```bash
npm ci
python3.11 -m venv .venv
.venv/bin/python -m pip install -r src/a2a_node/requirements-dev.txt
```

Keep changes focused on one issue. Before writing code, review the relevant
Hub, codec, Signal Gate, or A2A Node tests and preserve compatibility with the
documented public contracts.

## Code and documentation expectations

- Follow the existing JavaScript and Python style in the files you modify.
- Add JSDoc to new or changed public JavaScript functions, classes, and methods.
- Add or update tests for behavior changes, including failure and boundary cases.
- Update user-facing documentation when an API, configuration option, or workflow changes.
- Do not commit generated caches, credentials, personal filesystem paths, or private hostnames.

## Required checks

Run the same primary checks used by CI from the repository root:

```bash
npm ci
npm test
npm run benchmark:comms
```

Run the Python A2A Node tests with its package directory on `PYTHONPATH`:

```bash
.venv/bin/python -m pip install -r src/a2a_node/requirements-dev.txt
cd src/a2a_node
PYTHONPATH=. ../../.venv/bin/pytest tests/
```

The communication benchmark is deterministic and offline by default. Include
updated benchmark artifacts when a change intentionally affects codec results.

## Pull requests

1. Create a descriptive branch from the latest `main`.
2. Make a focused change with tests and documentation where appropriate.
3. Run the Node.js tests, communication benchmark, and Python tests.
4. Commit with a concise message that explains the purpose of the change.
5. Push your branch and open a pull request against `main`.

In the pull request, link the issue, summarize the approach, list the commands
you ran and their results, and call out any compatibility or security
considerations. Review feedback is a collaborative part of the process; please
keep follow-up commits within the original scope.

## Reporting bugs and security issues

Search the [issue tracker](https://github.com/Jason-Vaughan/Medusa/issues)
before opening a bug report. Include a minimal reproduction, expected and actual
behavior, environment details, and relevant logs with secrets removed.

Do not report vulnerabilities or sensitive conduct matters in a public issue.
Follow [SECURITY.md](SECURITY.md) and use the repository's private reporting
channel instead.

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
