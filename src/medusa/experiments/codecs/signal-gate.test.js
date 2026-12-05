'use strict';

/**
 * Test Suite for the Train 4 (v1.4.0) Signal Gate work (`Medusa#85`):
 * 1. `PositionalCompactCodec` (`positional-compact-v1`) — lossless round-trip, deterministic
 *    escaping, and fail-closed decoding.
 * 2. `SignalGateRouter` — the 5-profile declarative resolution table.
 * 3. `HubGraphCompiler` — deterministic event-graph compilation and cross-recipient isolation.
 * 4. Decoder-fix regression coverage: `repository` preservation and empty-`findings`
 *    normalization across `NaturalLanguageCodec`, `GraphCodec`, and `GraphDeltaCodec`.
 */

const { PositionalCompactCodec } = require('./PositionalCompactCodec');
const { SignalGateRouter, resolveSignalGateProfile } = require('./SignalGateRouter');
const { HubGraphCompiler } = require('./HubGraphCompiler');
const { NaturalLanguageCodec } = require('./NaturalLanguageCodec');
const { GraphCodec } = require('./GraphCodec');
const { GraphDeltaCodec, SharedGraphStore } = require('./GraphDeltaCodec');
const { CodecRegistry, VALID_KINDS, validateCanonicalMessage } = require('./CodecRegistry');

describe('PositionalCompactCodec (positional-compact-v1)', () => {
  let codec;
  beforeEach(() => {
    codec = new PositionalCompactCodec();
  });

  test('is registered as the 10th default codec', () => {
    const registry = new CodecRegistry();
    expect(registry.get('positional-compact-v1')).toBeInstanceOf(PositionalCompactCodec);
  });

  test('round-trips every canonical field losslessly, including special characters in summary', () => {
    const msg = {
      kind: 'review.findings',
      from: 'Medusa-Lane-A',
      to: 'Medusa-PM',
      id: 'pc-1',
      issue: [85, 86],
      pr: 86,
      repository: 'Jason-Vaughan/Medusa',
      base: 'main',
      headRefOid: '445566d',
      tests: '402/402',
      verdict: 'HOLD',
      status: 'open',
      summary: 'Has a | pipe, a \\ backslash, and a\nnewline.',
      scope: ['a.js', 'b.js'],
      constraints: ['bind_host=127.0.0.1', 'hmac_window=300'],
      findings: [{ severity: 'blocker', file: 'a.js', line: 1, summary: 'bad' }]
    };

    const envelope = codec.encode(msg);
    expect(envelope.wireText.startsWith('!p1|')).toBe(true);
    expect(typeof envelope.humanAuditText).toBe('string');

    const decoded = codec.decode(envelope);
    expect(decoded.ok).toBe(true);
    expect(decoded.message).toEqual(msg);
  });

  test('omits absent fields and reconstructs them as undefined, not empty strings', () => {
    const msg = { kind: 'task.ack', from: 'A', to: 'B', status: 'working' };
    const decoded = codec.decode(codec.encode(msg));
    expect(decoded.ok).toBe(true);
    expect(decoded.message).toEqual(msg);
    expect(decoded.message.pr).toBeUndefined();
    expect(decoded.message.scope).toBeUndefined();
  });

  test('fails closed on a column-count mismatch', () => {
    const decoded = codec.decode('!p1|task.ack|A|B');
    expect(decoded.ok).toBe(false);
    expect(decoded.errors[0]).toMatch(/column-count mismatch/);
  });

  test('fails closed on an unescaped literal newline', () => {
    const decoded = codec.decode('!p1|task.ack|A|B|id\nbroken|||||||||||||[]');
    expect(decoded.ok).toBe(false);
    expect(decoded.errors[0]).toMatch(/newline/);
  });

  test('fails closed on an unsupported version tag', () => {
    const msg = { kind: 'task.ack', from: 'A', to: 'B' };
    const wireText = codec.encode(msg).wireText.replace('!p1', '!p9');
    const decoded = codec.decode(wireText);
    expect(decoded.ok).toBe(false);
    expect(decoded.errors[0]).toMatch(/unsupported version tag/);
  });

  test('capabilities() reports the correct identity', () => {
    const caps = codec.capabilities();
    expect(caps.id).toBe('positional-compact-v1');
    expect(caps.losslessRoundTrip).toBe(true);
  });
});

describe('SignalGateRouter (5-Profile Rosetta Signal Gate)', () => {
  test('lists exactly the 5 named profiles', () => {
    const router = new SignalGateRouter();
    expect(router.listProfiles()).toEqual([
      'audit-slice', 'reasoning-safe', 'sprint-blackboard', 'positional-compact', 'stateless-cli'
    ]);
  });

  test('defaults to stateless-cli / typed-cmd-v1 when no profile is named', () => {
    expect(resolveSignalGateProfile({})).toEqual({ profile: 'stateless-cli', codecId: 'typed-cmd-v1' });
  });

  test('resolves audit-slice to hub-compiled-graph', () => {
    expect(resolveSignalGateProfile({ profile: 'audit-slice' })).toEqual({
      profile: 'audit-slice',
      codecId: 'hub-compiled-graph'
    });
  });

  test('resolves reasoning-safe to compact-json-v1 with the {format,think} advisory', () => {
    expect(resolveSignalGateProfile({ profile: 'reasoning-safe' })).toEqual({
      profile: 'reasoning-safe',
      codecId: 'compact-json-v1',
      advisory: { format: 'json', think: false }
    });
  });

  test('resolves sprint-blackboard by turn count + shared store, not just by name', () => {
    expect(resolveSignalGateProfile({ turnCount: 3, sharedStoreActive: true })).toEqual({
      profile: 'sprint-blackboard',
      codecId: 'blackboard-ref-v1'
    });
    // Turn count alone, with no active shared store, is not enough.
    expect(resolveSignalGateProfile({ turnCount: 5, sharedStoreActive: false }).profile).toBe('stateless-cli');
  });

  test('resolves positional-compact only when explicitly named or both peers opt in', () => {
    expect(resolveSignalGateProfile({ profile: 'positional-compact' }).codecId).toBe('positional-compact-v1');
    expect(resolveSignalGateProfile({ positionalOptIn: true }).codecId).toBe('positional-compact-v1');
    expect(resolveSignalGateProfile({ positionalOptIn: false }).codecId).not.toBe('positional-compact-v1');
  });

  test('falls back to nl-baseline-v1 when the receiver does not support codecs, overriding any profile', () => {
    expect(resolveSignalGateProfile({ profile: 'audit-slice', receiverSupportsCodecs: false })).toEqual({
      profile: 'fallback',
      codecId: 'nl-baseline-v1'
    });
  });

  test('falls back to nl-baseline-v1 with a warning on an unrecognized profile name', () => {
    const result = resolveSignalGateProfile({ profile: 'made-up-profile' });
    expect(result.profile).toBe('fallback');
    expect(result.codecId).toBe('nl-baseline-v1');
    expect(result.warning).toMatch(/made-up-profile/);
  });

  test('A-Gate #2: reasoningModel auto-triggers reasoning-safe with no explicit profile, but never overrides one', () => {
    expect(resolveSignalGateProfile({ reasoningModel: true })).toEqual({
      profile: 'reasoning-safe',
      codecId: 'compact-json-v1',
      advisory: { format: 'json', think: false }
    });
    expect(resolveSignalGateProfile({ reasoningModel: true, profile: 'stateless-cli' }).profile).toBe('stateless-cli');
  });

  test('A-Gate #2: canonicalMessageKind === "audit.conflict" auto-triggers audit-slice with no explicit profile, but never overrides one', () => {
    expect(resolveSignalGateProfile({ canonicalMessageKind: 'audit.conflict' })).toEqual({
      profile: 'audit-slice',
      codecId: 'hub-compiled-graph'
    });
    expect(resolveSignalGateProfile({ canonicalMessageKind: 'audit.conflict', profile: 'stateless-cli' }).profile).toBe('stateless-cli');
  });
});

describe('HubGraphCompiler (deterministic hub-compiled-graph projection)', () => {
  test('compiles the EXP D cross-agent conflict chain from structured changes, zero LLM tokens', () => {
    const compiler = new HubGraphCompiler();
    const scope = { recipient: 'Medusa-PM' };

    compiler.ingest({ id: 'd01', kind: 'task.assign', from: 'Medusa-PM', to: 'Medusa-Lane-A' }, scope);
    compiler.ingest(
      {
        id: 'd03', kind: 'state.update', from: 'Medusa-Lane-A', to: 'Medusa-PM',
        changes: [{ type: 'api', api: 'verifyHmacV2', note: 'returns {ok,reason} object (truthy in JS)' }]
      },
      scope
    );
    compiler.ingest(
      {
        id: 'd07', kind: 'state.update', from: 'Medusa-Lane-B', to: 'Medusa-PM',
        changes: [{ type: 'api', api: 'verifyHmacV2', note: 'guard checks it as boolean -> always truthy' }]
      },
      scope
    );
    compiler.ingest(
      {
        id: 'd11', kind: 'review.findings', from: 'Medusa-Lane-C', to: 'Medusa-PM',
        changes: [{ type: 'api', api: 'verifyHmacV2', note: 'mock masks the bypass' }]
      },
      scope
    );

    const slice = compiler.compileConflictSlice();
    expect(slice.ok).toBe(true);
    expect(slice.type).toBe('api');
    expect(slice.key).toBe('verifyHmacV2');
    expect(slice.hops).toBe(3);
    expect(slice.chain.map((h) => h.id)).toEqual(['d03', 'd07', 'd11']);

    const wire = compiler.renderWireAlert(slice, { pr: 91, headRefOid: 'b222222' });
    expect(wire).toBe(
      '!v1 hub.graph_alert pr=91 head=b222222 hops=3 chain=["d03:returns {ok,reason} object (truthy in JS)","d07:guard checks it as boolean -> always truthy","d11:mock masks the bypass"] action="verify_and_rule"'
    );

    const canonical = compiler.toCanonicalMessage(slice, { from: 'Hub', to: 'Medusa-Lane-A', pr: 91, headRefOid: 'b222222' });
    expect(canonical.kind).toBe('audit.conflict');
    expect(canonical.findings).toHaveLength(3);
  });

  test('reports a clean, ok:false slice with no manufactured conflict when nothing is connected yet', () => {
    const compiler = new HubGraphCompiler();
    compiler.ingest({ id: 'only', kind: 'state.update', from: 'A', to: 'B', changes: [{ type: 'file', file: 'x.js', note: 'first touch' }] });
    const slice = compiler.compileConflictSlice();
    expect(slice.ok).toBe(false);
    expect(slice.chain).toEqual([]);

    const canonical = compiler.toCanonicalMessage(slice, { from: 'Hub', to: 'A' });
    expect(canonical.findings).toEqual([]);
    expect(canonical.summary).toMatch(/no transitive conflict detected yet/);
  });

  test('ignores a change descriptor that names no indexable resource', () => {
    const compiler = new HubGraphCompiler();
    compiler.ingest({ id: 'm1', kind: 'state.update', from: 'A', to: 'B', changes: [{ type: 'file' /* no file/api/test/dependency key */ }] });
    expect(compiler.resourceIndex.size).toBe(0);
  });

  test('enforces CROSS_RECIPIENT_CONTEXT_REUSE isolation, matching every other stateful codec store', () => {
    const compiler = new HubGraphCompiler();
    compiler.ingest({ id: 'm1', kind: 'state.update', from: 'A', to: 'B' }, { recipient: 'Medusa-PM' });
    expect(() => compiler.ingest({ id: 'm2', kind: 'state.update', from: 'A', to: 'C' }, { recipient: 'Someone-Else' })).toThrow(
      /CROSS_RECIPIENT_CONTEXT_REUSE/
    );
  });

  test('A-Gate #1: clone() lets a caller preview an ingest without mutating the original', () => {
    const compiler = new HubGraphCompiler();
    const scope = { recipient: 'Medusa-PM' };
    compiler.ingest({ id: 'm1', kind: 'state.update', from: 'A', to: 'B', changes: [{ type: 'api', api: 'foo', note: 'first' }] }, scope);

    const preview = compiler.clone();
    preview.ingest({ id: 'm2', kind: 'state.update', from: 'A', to: 'B', changes: [{ type: 'api', api: 'foo', note: 'second' }] }, scope);

    // The clone sees the preview ingest...
    expect(preview.events).toHaveLength(2);
    expect(preview.compileConflictSlice().hops).toBe(2);
    // ...but the original is untouched.
    expect(compiler.events).toHaveLength(1);
    expect(compiler.compileConflictSlice().ok).toBe(false);

    // The clone is independently bound and still enforces isolation.
    expect(() => preview.ingest({ id: 'm3', kind: 'state.update', from: 'A', to: 'C' }, { recipient: 'Someone-Else' })).toThrow(
      /CROSS_RECIPIENT_CONTEXT_REUSE/
    );
  });
});

describe('BaseCodec: audit.conflict kind and context.auditSlice (Issue #85)', () => {
  test('VALID_KINDS includes audit.conflict', () => {
    expect(VALID_KINDS.has('audit.conflict')).toBe(true);
  });

  test('audit.conflict with a non-array findings is structurally invalid; a clean (empty) one is valid', () => {
    const bad = validateCanonicalMessage({ kind: 'audit.conflict', from: 'Hub', to: 'A', findings: 'not-an-array' });
    expect(bad.structuralValid).toBe(false);

    const clean = validateCanonicalMessage({ kind: 'audit.conflict', from: 'Hub', to: 'A', findings: [] });
    expect(clean.structuralValid).toBe(true);
  });

  test('context.auditSlice === true applies the same rule to any kind', () => {
    const result = validateCanonicalMessage(
      { kind: 'state.update', from: 'Hub', to: 'A', findings: 'not-an-array' },
      { auditSlice: true }
    );
    expect(result.structuralValid).toBe(false);
    expect(result.structuralErrors[0]).toMatch(/audit\.conflict/);
  });
});

describe('Decoder fixes: repository preservation & empty-findings normalization (Issue #85)', () => {
  const sample = {
    kind: 'review.findings', from: 'A', to: 'B', repository: 'Jason-Vaughan/Medusa',
    pr: 86, headRefOid: '223344b', verdict: 'PASS', findings: []
  };

  test('NaturalLanguageCodec preserves repository and normalizes empty findings', () => {
    const codec = new NaturalLanguageCodec();
    const decoded = codec.decode(codec.encode(sample));
    expect(decoded.ok).toBe(true);
    expect(decoded.message.repository).toBe('Jason-Vaughan/Medusa');
    expect(decoded.message.findings).toEqual([]);
  });

  test('GraphCodec preserves repository and normalizes empty findings', () => {
    const codec = new GraphCodec();
    const decoded = codec.decode(codec.encode(sample));
    expect(decoded.ok).toBe(true);
    expect(decoded.message.repository).toBe('Jason-Vaughan/Medusa');
    expect(decoded.message.findings).toEqual([]);
  });

  test('GraphDeltaCodec preserves repository and normalizes empty findings, across turns', () => {
    const codec = new GraphDeltaCodec();
    const senderStore = new SharedGraphStore();
    const receiverStore = new SharedGraphStore();
    const decoded = codec.decode(codec.encode(sample, { senderStore }), { receiverStore });
    expect(decoded.ok).toBe(true);
    expect(decoded.message.repository).toBe('Jason-Vaughan/Medusa');
    expect(decoded.message.findings).toEqual([]);
  });
});
