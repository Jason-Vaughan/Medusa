'use strict';

/**
 * Deterministic Hub-Compiled Graph Projection (`hub-compiled-graph`).
 *
 * Formalizes Experiment D's 48.6x context-compression result: instead of forwarding an
 * entire multi-agent sprint telemetry log (thousands of tokens of prose) to every reviewing
 * agent, the Hub itself deterministically indexes each message's self-reported *structured*
 * changes (`message.changes`, e.g. `{ type: 'api', api: 'verifyHmacV2', note: '...' }`) by the
 * file/API/test/dependency key they touch, and — with zero LLM tokens spent — walks the
 * resulting graph to project a single compact "conflict slice": the ordered chain of messages
 * that touched the same resource, each carrying only the sender's own one-line structured
 * note. No semantic judgment happens here; a `hub.graph_alert` names what is causally
 * connected, and leaves *whether* it is actually a bug to the receiving agent's own
 * `decision.verdict` (`action: "verify_and_rule"`).
 */

const RESOURCE_TYPES = new Set(['file', 'api', 'test', 'dependency']);

/**
 * Normalizes a single structured change descriptor, rejecting one that names no indexable
 * resource key (a change with no `file`/`api`/`test`/`dependency` cannot be connected to
 * anything else in the graph, so it is dropped rather than silently kept as dead weight).
 *
 * @param {object} change - Caller-supplied change descriptor.
 * @returns {{ type: string, key: string, note: string } | null}
 */
function normalizeChange(change) {
  if (!change || typeof change !== 'object') return null;
  const type = RESOURCE_TYPES.has(change.type) ? change.type : null;
  const key = change.file || change.api || change.test || change.dependency || null;
  if (!type || !key) return null;
  return { type, key: String(key), note: typeof change.note === 'string' ? change.note : '' };
}

/**
 * Deterministic, zero-LLM-token event graph compiler. One instance tracks exactly one
 * recipient/session's event stream — matching `MedusaServer.bindStoreToRecipient`'s
 * `CROSS_RECIPIENT_CONTEXT_REUSE` isolation for every other stateful codec store — so one
 * recipient's structured changes can never leak into a conflict slice compiled for another.
 */
class HubGraphCompiler {
  /**
   * Initializes an empty event graph: no events ingested, no resource index entries, and no
   * recipient/session scope bound yet.
   */
  constructor() {
    this.events = [];
    this.resourceIndex = new Map(); // `${type}:${key}` -> event indexes touching it, in order
    this._boundScopeKey = undefined;
    this._boundRecipient = undefined;
    this._boundSession = undefined;
  }

  /**
   * Binds this compiler to the `(recipient, sessionId)` scope it was first used for, throwing
   * a `CROSS_RECIPIENT_CONTEXT_REUSE`-coded error on a later mismatch.
   *
   * @param {string} [recipient] - Canonical message recipient (`canonicalMessage.to`).
   * @param {string} [sessionId] - Optional session identifier narrowing the scope further.
   */
  bindScope(recipient, sessionId) {
    const key = `${recipient || ''}::${sessionId || ''}`;
    if (this._boundScopeKey === undefined) {
      this._boundScopeKey = key;
      this._boundRecipient = recipient;
      this._boundSession = sessionId;
      return;
    }
    if (this._boundScopeKey !== key) {
      throw new Error(
        `CROSS_RECIPIENT_CONTEXT_REUSE: HubGraphCompiler is bound to recipient/session "${this._boundScopeKey}" and cannot be reused for "${key}"`
      );
    }
  }

  /**
   * Creates a deep, independent clone of this compiler — including its bound scope — so a
   * caller can preview the effect of ingesting a message (e.g. to build a `hub-compiled-graph`
   * envelope before a request has cleared idempotency/validation checks) without mutating the
   * durable original.
   *
   * @returns {HubGraphCompiler}
   */
  clone() {
    const copy = new HubGraphCompiler();
    copy.events = JSON.parse(JSON.stringify(this.events));
    for (const [key, eventIndexes] of this.resourceIndex.entries()) {
      copy.resourceIndex.set(key, [...eventIndexes]);
    }
    copy._boundScopeKey = this._boundScopeKey;
    copy._boundRecipient = this._boundRecipient;
    copy._boundSession = this._boundSession;
    return copy;
  }

  /**
   * Ingests one canonical message's self-reported structured changes into the event graph.
   * Messages carrying no `changes` array (ordinary coordination traffic) are still recorded —
   * so `events` stays a faithful ordered log — but contribute no resource-index edges.
   *
   * @param {object} message - Canonical semantic message, optionally carrying `changes: []`.
   * @param {{ recipient?: string, sessionId?: string }} [scope={}] - Binding scope for this ingest.
   * @returns {number} The event's index in `this.events`.
   */
  ingest(message, scope = {}) {
    this.bindScope(scope.recipient, scope.sessionId);
    if (!message || typeof message !== 'object') {
      throw new Error('HubGraphCompiler.ingest requires a canonical message object');
    }

    const changes = Array.isArray(message.changes) ? message.changes.map(normalizeChange).filter(Boolean) : [];
    const eventIndex = this.events.length;
    this.events.push({ message, changes });

    for (const change of changes) {
      const resourceKey = `${change.type}:${change.key}`;
      if (!this.resourceIndex.has(resourceKey)) {
        this.resourceIndex.set(resourceKey, []);
      }
      this.resourceIndex.get(resourceKey).push(eventIndex);
    }

    return eventIndex;
  }

  /**
   * Deterministically projects the single longest "transitive conflict slice": the ordered
   * chain of events that touched the same file/API/test/dependency key, each hop annotated
   * with only that sender's own structured `note` — never a resynthesized summary.
   *
   * @param {{ type?: string, key?: string }} [target={}] - Pin to a specific resource; omit to
   *   auto-select the resource with the most hops (ties broken by earliest first touch).
   * @returns {{ ok: boolean, type?: string, key?: string, hops: number, chain: Array<{ eventIndex: number, id: string|undefined, note: string }> }}
   */
  compileConflictSlice(target = {}) {
    let resourceKey = null;
    if (target.type && target.key) {
      resourceKey = `${target.type}:${target.key}`;
      if (!this.resourceIndex.has(resourceKey)) {
        return { ok: false, type: target.type, key: target.key, hops: 0, chain: [] };
      }
    } else {
      let best = null;
      for (const [key, eventIndexes] of this.resourceIndex.entries()) {
        if (eventIndexes.length < 2) continue;
        if (!best || eventIndexes.length > best[1].length || (eventIndexes.length === best[1].length && eventIndexes[0] < best[1][0])) {
          best = [key, eventIndexes];
        }
      }
      if (!best) return { ok: false, type: null, key: null, hops: 0, chain: [] };
      resourceKey = best[0];
    }

    const [type, ...keyParts] = resourceKey.split(':');
    const key = keyParts.join(':');
    const eventIndexes = this.resourceIndex.get(resourceKey) || [];

    const chain = eventIndexes.map((eventIndex) => {
      const { message, changes } = this.events[eventIndex];
      const matched = changes.find((c) => c.type === type && c.key === key);
      return {
        eventIndex,
        id: message.id,
        note: matched ? matched.note : ''
      };
    });

    return { ok: true, type, key, hops: chain.length, chain };
  }

  /**
   * Renders a `compileConflictSlice()` result as the canonical `audit.conflict` semantic
   * message, suitable for any registered codec to encode, or for `renderWireAlert()` below.
   *
   * @param {{ hops: number, chain: Array<{ id: string|undefined, note: string }> }} slice - Result of `compileConflictSlice()`.
   * @param {{ from: string, to: string, pr?: number, headRefOid?: string, action?: string }} envelope - Message routing/reference fields.
   * @returns {object} Canonical `audit.conflict` message.
   */
  toCanonicalMessage(slice, envelope) {
    return {
      kind: 'audit.conflict',
      from: envelope.from,
      to: envelope.to,
      pr: envelope.pr,
      headRefOid: envelope.headRefOid,
      findings: slice.chain.map((hop, idx) => ({
        severity: 'conflict',
        hop: idx,
        id: hop.id,
        summary: hop.note
      })),
      summary: slice.ok
        ? `hub-compiled-graph: ${slice.hops}-hop conflict slice on ${slice.type}:${slice.key}; action=${envelope.action || 'verify_and_rule'}`
        : 'hub-compiled-graph: no transitive conflict detected yet'
    };
  }

  /**
   * Renders a `compileConflictSlice()` result directly as the compact single-line
   * `hub-compiled-graph` wire alert (the profile used by `SignalGateRouter`'s `audit-slice`).
   *
   * @param {{ hops: number, chain: Array<{ id: string|undefined, note: string }> }} slice - Result of `compileConflictSlice()`.
   * @param {{ pr?: number, headRefOid?: string, action?: string }} [envelope={}] - Reference fields for the alert line.
   * @returns {string}
   */
  renderWireAlert(slice, envelope = {}) {
    const chain = slice.chain.map((hop) => `${hop.id || '?'}:${hop.note}`);
    const action = envelope.action || 'verify_and_rule';
    const parts = ['!v1', 'hub.graph_alert'];
    if (envelope.pr !== undefined) parts.push(`pr=${envelope.pr}`);
    if (envelope.headRefOid !== undefined) parts.push(`head=${envelope.headRefOid}`);
    parts.push(`hops=${slice.hops}`);
    parts.push(`chain=${JSON.stringify(chain)}`);
    parts.push(`action="${action}"`);
    return parts.join(' ');
  }
}

module.exports = {
  HubGraphCompiler,
  normalizeChange,
  RESOURCE_TYPES
};
