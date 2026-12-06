'use strict';

/**
 * Test Suite for the pure-Node.js `.git` fallback chain (`resolveGitSha.js`, Issue #91).
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const {
  resolveGitSha,
  isValidSha,
  isSafeRefPath,
  resolveGitDir,
  resolveCommonDir,
  resolveHeadSha
} = require('./resolveGitSha');

const SHA_A = 'a'.repeat(40);
const SHA_B = 'b'.repeat(40);
const SHA_256 = 'c'.repeat(64);

/**
 * Creates a fresh temporary directory for one test's fake repository root.
 * @returns {string}
 */
function makeTempRoot() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'resolve-git-sha-test-'));
}

describe('isValidSha', () => {
  test('accepts a 40-char SHA-1 and a 64-char SHA-256, case-insensitively', () => {
    expect(isValidSha(SHA_A)).toBe(true);
    expect(isValidSha(SHA_A.toUpperCase())).toBe(true);
    expect(isValidSha(SHA_256)).toBe(true);
  });

  test('rejects non-hex, wrong-length, and non-string values', () => {
    expect(isValidSha('not-a-sha')).toBe(false);
    expect(isValidSha('a'.repeat(39))).toBe(false);
    expect(isValidSha('')).toBe(false);
    expect(isValidSha(null)).toBe(false);
    expect(isValidSha(undefined)).toBe(false);
  });
});

describe('isSafeRefPath', () => {
  test('accepts an ordinary branch ref', () => {
    expect(isSafeRefPath('refs/heads/main')).toBe(true);
    expect(isSafeRefPath('refs/remotes/origin/main')).toBe(true);
  });

  test('rejects path traversal, absolute paths, and control characters', () => {
    expect(isSafeRefPath('../../etc/passwd')).toBe(false);
    expect(isSafeRefPath('refs/heads/../../../etc/passwd')).toBe(false);
    expect(isSafeRefPath('/etc/passwd')).toBe(false);
    expect(isSafeRefPath('\\etc\\passwd')).toBe(false);
    expect(isSafeRefPath('refs/heads/\x00evil')).toBe(false);
    expect(isSafeRefPath('')).toBe(false);
    expect(isSafeRefPath('refs/heads/.')).toBe(false);
  });
});

describe('resolveGitSha', () => {
  let repoRoot;

  afterEach(() => {
    if (repoRoot) {
      fs.rmSync(repoRoot, { recursive: true, force: true });
      repoRoot = null;
    }
  });

  test('git binary succeeds -> returns the git output', () => {
    repoRoot = makeTempRoot();
    const execFn = jest.fn(() => `${SHA_A}\n`);

    const result = resolveGitSha({ repoRoot, execFn, env: {} });

    expect(result).toBe(SHA_A);
    expect(execFn).toHaveBeenCalledWith('git rev-parse HEAD', expect.objectContaining({ cwd: repoRoot }));
  });

  test('git binary fails + standard .git with a loose ref -> returns the SHA', () => {
    repoRoot = makeTempRoot();
    const gitDir = path.join(repoRoot, '.git');
    fs.mkdirSync(path.join(gitDir, 'refs', 'heads'), { recursive: true });
    fs.writeFileSync(path.join(gitDir, 'HEAD'), 'ref: refs/heads/main\n');
    fs.writeFileSync(path.join(gitDir, 'refs', 'heads', 'main'), `${SHA_A}\n`);

    const execFn = jest.fn(() => {
      throw new Error('git: command not found');
    });

    expect(resolveGitSha({ repoRoot, execFn, env: {} })).toBe(SHA_A);
  });

  test('git binary fails + detached HEAD (a raw SHA in .git/HEAD) -> returns the SHA', () => {
    repoRoot = makeTempRoot();
    const gitDir = path.join(repoRoot, '.git');
    fs.mkdirSync(gitDir, { recursive: true });
    fs.writeFileSync(path.join(gitDir, 'HEAD'), `${SHA_B}\n`);

    const execFn = jest.fn(() => {
      throw new Error('git: command not found');
    });

    expect(resolveGitSha({ repoRoot, execFn, env: {} })).toBe(SHA_B);
  });

  test('git binary fails + packed-refs only (no loose ref file) -> returns the SHA', () => {
    repoRoot = makeTempRoot();
    const gitDir = path.join(repoRoot, '.git');
    fs.mkdirSync(gitDir, { recursive: true });
    fs.writeFileSync(path.join(gitDir, 'HEAD'), 'ref: refs/heads/main\n');
    fs.writeFileSync(
      path.join(gitDir, 'packed-refs'),
      `# pack-refs with: peeled fully-peeled sorted\n${SHA_A} refs/heads/main\n${SHA_B} refs/heads/other\n^${SHA_B}deadbeef\n`
    );

    const execFn = jest.fn(() => {
      throw new Error('git: command not found');
    });

    expect(resolveGitSha({ repoRoot, execFn, env: {} })).toBe(SHA_A);
  });

  test('git binary fails + linked worktree (.git file -> gitdir: + commondir + packed-refs) -> returns the SHA', () => {
    repoRoot = makeTempRoot();
    const mainGitDir = path.join(repoRoot, 'main-repo-git');
    const worktreeGitDir = path.join(mainGitDir, 'worktrees', 'my-worktree');
    fs.mkdirSync(worktreeGitDir, { recursive: true });

    // The worktree's own .git is a FILE pointing at its private git dir.
    fs.writeFileSync(path.join(repoRoot, '.git'), `gitdir: ${worktreeGitDir}\n`);
    // The worktree-private git dir names the shared common dir.
    fs.writeFileSync(path.join(worktreeGitDir, 'commondir'), '../..\n');
    // Detached-style resolution through a ref that only exists in packed-refs (shared dir).
    fs.writeFileSync(path.join(worktreeGitDir, 'HEAD'), 'ref: refs/heads/feature\n');
    fs.writeFileSync(path.join(mainGitDir, 'packed-refs'), `${SHA_B} refs/heads/feature\n`);

    const execFn = jest.fn(() => {
      throw new Error('git: command not found');
    });

    expect(resolveGitSha({ repoRoot, execFn, env: {} })).toBe(SHA_B);
  });

  test('git binary fails + linked worktree with a loose ref in the common dir -> returns the SHA', () => {
    repoRoot = makeTempRoot();
    const mainGitDir = path.join(repoRoot, 'main-repo-git');
    const worktreeGitDir = path.join(mainGitDir, 'worktrees', 'my-worktree');
    fs.mkdirSync(path.join(mainGitDir, 'refs', 'heads'), { recursive: true });
    fs.mkdirSync(worktreeGitDir, { recursive: true });

    fs.writeFileSync(path.join(repoRoot, '.git'), `gitdir: ${worktreeGitDir}`);
    fs.writeFileSync(path.join(worktreeGitDir, 'commondir'), '../..');
    fs.writeFileSync(path.join(worktreeGitDir, 'HEAD'), 'ref: refs/heads/feature\n');
    fs.writeFileSync(path.join(mainGitDir, 'refs', 'heads', 'feature'), `${SHA_A}\n`);

    const execFn = jest.fn(() => {
      throw new Error('git: command not found');
    });

    expect(resolveGitSha({ repoRoot, execFn, env: {} })).toBe(SHA_A);
  });

  test('unsafe ref path traversal in .git/HEAD is rejected safely and falls through to "unknown"', () => {
    repoRoot = makeTempRoot();
    const gitDir = path.join(repoRoot, '.git');
    fs.mkdirSync(gitDir, { recursive: true });
    fs.writeFileSync(path.join(gitDir, 'HEAD'), 'ref: ../../etc/passwd\n');

    const execFn = jest.fn(() => {
      throw new Error('git: command not found');
    });

    expect(resolveGitSha({ repoRoot, execFn, env: {} })).toBe('unknown');
  });

  test('missing .git + MEDUSA_GIT_SHA set -> returns the trimmed env value', () => {
    repoRoot = makeTempRoot();
    const execFn = jest.fn(() => {
      throw new Error('git: command not found');
    });

    expect(resolveGitSha({ repoRoot, execFn, env: { MEDUSA_GIT_SHA: `  ${SHA_A}  ` } })).toBe(SHA_A);
  });

  test('missing .git + no MEDUSA_GIT_SHA -> returns "unknown"', () => {
    repoRoot = makeTempRoot();
    const execFn = jest.fn(() => {
      throw new Error('git: command not found');
    });

    expect(resolveGitSha({ repoRoot, execFn, env: {} })).toBe('unknown');
  });

  test('git succeeding but printing something non-SHA-shaped still falls through to the .git inspection', () => {
    repoRoot = makeTempRoot();
    const gitDir = path.join(repoRoot, '.git');
    fs.mkdirSync(gitDir, { recursive: true });
    fs.writeFileSync(path.join(gitDir, 'HEAD'), `${SHA_A}\n`);

    const execFn = jest.fn(() => 'fatal: not a git repository\n');

    expect(resolveGitSha({ repoRoot, execFn, env: {} })).toBe(SHA_A);
  });

  test('resolves the real repository checkout end-to-end via the default git path', () => {
    const { execSync } = require('child_process');
    const expected = execSync('git rev-parse HEAD', { cwd: path.join(__dirname, '../..') }).toString().trim();
    expect(resolveGitSha({ repoRoot: path.join(__dirname, '../..') })).toBe(expected);
  });
});

describe('resolveGitDir / resolveCommonDir / resolveHeadSha (direct unit coverage)', () => {
  let repoRoot;

  afterEach(() => {
    if (repoRoot) {
      fs.rmSync(repoRoot, { recursive: true, force: true });
      repoRoot = null;
    }
  });

  test('resolveGitDir returns null when .git does not exist', () => {
    repoRoot = makeTempRoot();
    expect(resolveGitDir(repoRoot, fs)).toBeNull();
  });

  test('resolveGitDir returns null for a malformed .git file with no gitdir: line', () => {
    repoRoot = makeTempRoot();
    fs.writeFileSync(path.join(repoRoot, '.git'), 'not a valid pointer file\n');
    expect(resolveGitDir(repoRoot, fs)).toBeNull();
  });

  test('resolveCommonDir returns gitDir itself when commondir is absent', () => {
    repoRoot = makeTempRoot();
    const gitDir = path.join(repoRoot, '.git');
    fs.mkdirSync(gitDir, { recursive: true });
    expect(resolveCommonDir(gitDir, fs)).toBe(gitDir);
  });

  test('resolveHeadSha returns null when HEAD is absent', () => {
    repoRoot = makeTempRoot();
    const gitDir = path.join(repoRoot, '.git');
    fs.mkdirSync(gitDir, { recursive: true });
    expect(resolveHeadSha(gitDir, gitDir, fs)).toBeNull();
  });

  test('resolveHeadSha returns null for an unresolvable ref (no loose ref, no packed-refs)', () => {
    repoRoot = makeTempRoot();
    const gitDir = path.join(repoRoot, '.git');
    fs.mkdirSync(gitDir, { recursive: true });
    fs.writeFileSync(path.join(gitDir, 'HEAD'), 'ref: refs/heads/does-not-exist\n');
    expect(resolveHeadSha(gitDir, gitDir, fs)).toBeNull();
  });
});
