'use strict';

/**
 * Pure-Node.js fallback chain for resolving the Hub's running commit SHA, so `GET /version`,
 * `GET /health`, and the WS `registered` handshake never silently report `"unknown"` just
 * because `git` could not run (Issue #91): a minimal-`PATH` daemon environment (e.g. macOS
 * `launchd`'s default `PATH=/usr/bin:/bin:/usr/sbin:/sbin`) can invoke a `git` binary that
 * fails — most commonly because the Xcode Command Line Tools license has not been
 * re-accepted after an OS/Xcode update — even though the checkout itself is perfectly valid.
 *
 * Resolution order: `git rev-parse HEAD` -> direct `.git` inspection (loose ref, detached
 * `HEAD`, or `packed-refs`, respecting a linked worktree/submodule's `gitdir:` + `commondir`)
 * -> the `MEDUSA_GIT_SHA` environment variable -> `"unknown"`.
 */

const fs = require('fs');
const path = require('path');

const SHA_PATTERN = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/i;

/**
 * Checks whether a string is a syntactically valid Git commit SHA (SHA-1 or SHA-256).
 *
 * @param {string} value - Candidate SHA string.
 * @returns {boolean}
 */
function isValidSha(value) {
  return typeof value === 'string' && SHA_PATTERN.test(value.trim());
}

/**
 * Checks whether a ref name extracted from `HEAD`'s `ref: <refName>` line is safe to resolve
 * into a filesystem path — rejecting `..`/`.` segments, an absolute (leading `/` or `\`) path,
 * and control characters, so a corrupted or malicious `.git/HEAD` can never escape the git/
 * common directory it is being resolved against.
 *
 * @param {string} refName - Candidate ref name (e.g. `"refs/heads/main"`).
 * @returns {boolean}
 */
function isSafeRefPath(refName) {
  if (typeof refName !== 'string' || refName.length === 0) return false;
  // eslint-disable-next-line no-control-regex
  if (/[\x00-\x1f]/.test(refName)) return false;
  if (refName.startsWith('/') || refName.startsWith('\\')) return false;
  const segments = refName.split(/[/\\]/);
  return !segments.some((segment) => segment === '..' || segment === '.' || segment === '');
}

/**
 * Resolves the actual git directory for `repoRoot` — itself when `.git` is a directory, or the
 * target of a linked worktree/submodule's `.git` file (`gitdir: <path>`, resolved relative to
 * `repoRoot` when the path inside it is not already absolute).
 *
 * @param {string} repoRoot - Repository working-tree root.
 * @param {object} fsModule - Injectable `fs` module (for tests).
 * @returns {string|null} Absolute path to the git directory, or `null` if neither form exists.
 */
function resolveGitDir(repoRoot, fsModule) {
  const gitPath = path.join(repoRoot, '.git');

  let stat;
  try {
    stat = fsModule.statSync(gitPath);
  } catch (_err) {
    return null;
  }

  if (stat.isDirectory()) {
    return gitPath;
  }

  let contents;
  try {
    contents = fsModule.readFileSync(gitPath, 'utf8');
  } catch (_err) {
    return null;
  }

  const match = contents.match(/^gitdir:\s*(.+?)\s*$/m);
  if (!match) return null;

  const gitDirRaw = match[1];
  return path.isAbsolute(gitDirRaw) ? gitDirRaw : path.resolve(repoRoot, gitDirRaw);
}

/**
 * Resolves the git "common directory" for `gitDir` — itself, unless `<gitDir>/commondir`
 * names a different directory. A linked worktree's loose refs and `packed-refs` live in the
 * shared common directory, not the worktree-private git directory.
 *
 * @param {string} gitDir - Git directory resolved by `resolveGitDir()`.
 * @param {object} fsModule - Injectable `fs` module (for tests).
 * @returns {string} Absolute path to the common directory.
 */
function resolveCommonDir(gitDir, fsModule) {
  let contents;
  try {
    contents = fsModule.readFileSync(path.join(gitDir, 'commondir'), 'utf8');
  } catch (_err) {
    return gitDir;
  }

  const commonDirRaw = contents.trim();
  if (!commonDirRaw) return gitDir;
  return path.isAbsolute(commonDirRaw) ? commonDirRaw : path.resolve(gitDir, commonDirRaw);
}

/**
 * Reads a loose ref file at `path.join(baseDir, refName)`, if present.
 *
 * @param {string} baseDir - Directory the ref path is resolved against.
 * @param {string} refName - Ref name already validated by `isSafeRefPath()`.
 * @param {object} fsModule - Injectable `fs` module (for tests).
 * @returns {string|null} The ref's SHA, or `null` if the file does not exist or holds no valid SHA.
 */
function readLooseRef(baseDir, refName, fsModule) {
  let contents;
  try {
    contents = fsModule.readFileSync(path.join(baseDir, refName), 'utf8');
  } catch (_err) {
    return null;
  }
  const trimmed = contents.trim();
  return isValidSha(trimmed) ? trimmed : null;
}

/**
 * Looks up `refName`'s commit SHA in `<commonDir>/packed-refs`, ignoring comment lines (`#`)
 * and peeled-tag lines (`^`), and requiring an exact `"<sha> <refName>"` match.
 *
 * @param {string} commonDir - Git common directory.
 * @param {string} refName - Ref name to look up (e.g. `"refs/heads/main"`).
 * @param {object} fsModule - Injectable `fs` module (for tests).
 * @returns {string|null} The ref's SHA, or `null` if not found.
 */
function readPackedRef(commonDir, refName, fsModule) {
  let contents;
  try {
    contents = fsModule.readFileSync(path.join(commonDir, 'packed-refs'), 'utf8');
  } catch (_err) {
    return null;
  }

  for (const line of contents.split('\n')) {
    if (line.length === 0 || line.startsWith('#') || line.startsWith('^')) continue;
    const spaceIdx = line.indexOf(' ');
    if (spaceIdx === -1) continue;
    const sha = line.slice(0, spaceIdx);
    const name = line.slice(spaceIdx + 1).trim();
    if (name === refName && isValidSha(sha)) {
      return sha;
    }
  }
  return null;
}

/**
 * Resolves `<gitDir>/HEAD` into a commit SHA: directly, when `HEAD` holds a detached SHA, or by
 * following `ref: <refName>` through a loose ref file (checked in `gitDir`, then `commonDir` if
 * different) and finally `<commonDir>/packed-refs`. An unsafe `refName` (path traversal, an
 * absolute path, or control characters) is rejected and falls through without being resolved.
 *
 * @param {string} gitDir - Git directory resolved by `resolveGitDir()`.
 * @param {string} commonDir - Git common directory resolved by `resolveCommonDir()`.
 * @param {object} fsModule - Injectable `fs` module (for tests).
 * @returns {string|null} The resolved SHA, or `null` if `HEAD` could not be resolved safely.
 */
function resolveHeadSha(gitDir, commonDir, fsModule) {
  let headContents;
  try {
    headContents = fsModule.readFileSync(path.join(gitDir, 'HEAD'), 'utf8');
  } catch (_err) {
    return null;
  }

  const trimmed = headContents.trim();
  if (isValidSha(trimmed)) {
    return trimmed;
  }

  const refMatch = trimmed.match(/^ref:\s*(.+)$/);
  if (!refMatch) return null;

  const refName = refMatch[1].trim();
  if (!isSafeRefPath(refName)) return null;

  const looseInGitDir = readLooseRef(gitDir, refName, fsModule);
  if (looseInGitDir) return looseInGitDir;

  if (commonDir !== gitDir) {
    const looseInCommonDir = readLooseRef(commonDir, refName, fsModule);
    if (looseInCommonDir) return looseInCommonDir;
  }

  return readPackedRef(commonDir, refName, fsModule);
}

/**
 * Resolves the running Hub's commit SHA: `git rev-parse HEAD` first (preserving existing
 * behavior for every environment where `git` runs cleanly), then a pure-Node.js `.git`
 * inspection fallback (Issue #91), then `MEDUSA_GIT_SHA`, then `"unknown"`.
 *
 * @param {object} [options={}] - Resolution options.
 * @param {string} [options.repoRoot] - Repository working-tree root. Defaults to the real repo root.
 * @param {Function} [options.execFn] - Injectable `(command, options) => Buffer|string` sync exec function (for tests). Defaults to `child_process.execSync`.
 * @param {object} [options.env] - Injectable environment object (for tests). Defaults to `process.env`.
 * @param {object} [options.fs] - Injectable `fs` module (for tests). Defaults to the real `fs`.
 * @returns {string}
 */
function resolveGitSha(options = {}) {
  const repoRoot = options.repoRoot || path.join(__dirname, '../..');
  const execFn = options.execFn || require('child_process').execSync;
  const env = options.env || process.env;
  const fsModule = options.fs || fs;

  try {
    const output = execFn('git rev-parse HEAD', {
      cwd: repoRoot,
      stdio: ['ignore', 'pipe', 'ignore']
    }).toString().trim();
    if (isValidSha(output)) {
      return output;
    }
  } catch (_error) {
    // Fall through to the pure-Node.js .git inspection below.
  }

  try {
    const gitDir = resolveGitDir(repoRoot, fsModule);
    if (gitDir) {
      const commonDir = resolveCommonDir(gitDir, fsModule);
      const sha = resolveHeadSha(gitDir, commonDir, fsModule);
      if (sha) return sha;
    }
  } catch (_error) {
    // Fall through to the environment-variable fallback below.
  }

  const envSha = env.MEDUSA_GIT_SHA && env.MEDUSA_GIT_SHA.trim();
  return envSha || 'unknown';
}

module.exports = {
  resolveGitSha,
  isValidSha,
  isSafeRefPath,
  resolveGitDir,
  resolveCommonDir,
  resolveHeadSha,
  readLooseRef,
  readPackedRef
};
