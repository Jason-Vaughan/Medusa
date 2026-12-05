'use strict';

/**
 * 5-Profile Rosetta Signal Gate (`signal-gate-v1`).
 *
 * A caller only reaches this router by opting in — passing an explicit `profile`, or
 * `codec: "auto"` — on `POST /messages/direct`; a request that names neither takes the Hub's
 * pre-existing legacy path untouched. Once opted in, this is a small declarative policy table,
 * not a learned or stateful component: the same input always resolves to the same profile.
 */

const PROFILES = [
  'audit-slice',
  'reasoning-safe',
  'sprint-blackboard',
  'positional-compact',
  'stateless-cli'
];

/**
 * Resolves which codec (and, for `reasoning-safe`, which model-call advisory) a message should
 * use, given the caller's requested profile (if any) and what the Hub currently knows about the
 * conversation and the receiver. Evaluated top-to-bottom, first match wins.
 *
 * @param {object} [input={}] - Routing input.
 * @param {string} [input.profile] - Explicitly requested profile name, if any.
 * @param {number} [input.turnCount=0] - Turns exchanged so far in this conversation.
 * @param {boolean} [input.sharedStoreActive=false] - Whether a stateful store (e.g. a bound `BlackboardStore`) already exists for this recipient.
 * @param {boolean} [input.positionalOptIn=false] - Whether BOTH sender and receiver have advertised `positionalOptIn`.
 * @param {boolean} [input.receiverSupportsCodecs=true] - Whether the receiver advertises any codec support at all.
 * @param {boolean} [input.reasoningModel=false] - Whether the sender or the receiver is a reasoning/thinking model; auto-triggers `reasoning-safe` even with no explicit `profile`.
 * @param {string} [input.canonicalMessageKind] - `canonicalMessage.kind`, if supplied; `"audit.conflict"` auto-triggers `audit-slice` even with no explicit `profile`.
 * @returns {{ profile: string, codecId: string, advisory?: object, warning?: string }}
 */
function resolveSignalGateProfile(input = {}) {
  const {
    profile,
    turnCount = 0,
    sharedStoreActive = false,
    positionalOptIn = false,
    receiverSupportsCodecs = true,
    reasoningModel = false,
    canonicalMessageKind
  } = input;

  if (!receiverSupportsCodecs) {
    return { profile: 'fallback', codecId: 'nl-baseline-v1' };
  }
  if (profile === 'audit-slice' || (!profile && canonicalMessageKind === 'audit.conflict')) {
    return { profile: 'audit-slice', codecId: 'hub-compiled-graph' };
  }
  if (profile === 'positional-compact' || positionalOptIn === true) {
    return { profile: 'positional-compact', codecId: 'positional-compact-v1' };
  }
  if (profile === 'reasoning-safe' || (!profile && reasoningModel === true)) {
    return { profile: 'reasoning-safe', codecId: 'compact-json-v1', advisory: { format: 'json', think: false } };
  }
  if (profile === 'sprint-blackboard' || (turnCount >= 3 && sharedStoreActive)) {
    return { profile: 'sprint-blackboard', codecId: 'blackboard-ref-v1' };
  }
  if (!profile || profile === 'stateless-cli') {
    return { profile: 'stateless-cli', codecId: 'typed-cmd-v1' };
  }

  return {
    profile: 'fallback',
    codecId: 'nl-baseline-v1',
    warning: `Unknown signal-gate profile "${profile}"; falling back to nl-baseline-v1`
  };
}

/**
 * Thin, stateless wrapper around `resolveSignalGateProfile()` for call sites (and tests) that
 * prefer an object with a `listProfiles()` helper over importing the bare function.
 */
class SignalGateRouter {
  /**
   * Resolves a routing decision. See `resolveSignalGateProfile()` for the input/output shape.
   *
   * @param {object} [input={}] - Routing input.
   * @returns {{ profile: string, codecId: string, advisory?: object, warning?: string }}
   */
  resolve(input = {}) {
    return resolveSignalGateProfile(input);
  }

  /**
   * Lists the 5 named profiles this router recognizes (excluding the implicit `fallback`),
   * for advertising on `GET /version` and `GET /health`.
   *
   * @returns {string[]}
   */
  listProfiles() {
    return [...PROFILES];
  }
}

module.exports = {
  SignalGateRouter,
  resolveSignalGateProfile,
  PROFILES
};
