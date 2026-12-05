'use strict';

/**
 * Approach J — Positional Compact Codec (`positional-compact-v1`).
 *
 * Formalizes the AI-invented emergent shorthand observed during the live multi-provider
 * interoperability trial (Experiment A): a single-line, fixed 17-column pipe-delimited
 * positional tuple —
 *   `!p1|<kind>|<from>|<to>|<id>|<issue>|<pr>|<repo>|<branch>|<sha>|<tests>|<verdict>|<status>|<summary>|<scope>|<constraints>|<findings>`
 * — with deterministic escaping so embedded `\`, `|`, and newline bytes in any column
 * (most commonly `summary`) never desynchronize column boundaries, and strict fail-closed
 * decoding so a malformed or truncated wire line is rejected rather than silently
 * misattributing a value to the wrong field.
 */

const { BaseCodec, formatHumanAuditText } = require('./BaseCodec');

const VERSION_TAG = '!p1';

// Column order after the version tag — fixed and positional, never reordered.
const COLUMNS = [
  'kind',
  'from',
  'to',
  'id',
  'issue',
  'pr',
  'repository',
  'base',
  'headRefOid',
  'tests',
  'verdict',
  'status',
  'summary',
  'scope',
  'constraints',
  'findings'
];

const JSON_COLUMNS = new Set(['scope', 'constraints', 'findings']);
const TOTAL_COLUMNS = COLUMNS.length + 1; // + the version tag itself

/**
 * Escapes a single column value for safe inclusion between unescaped `|` delimiters.
 * Order matters: backslashes must be doubled first, so a later-introduced `\|` or `\n`
 * escape sequence can never be confused with a backslash that was already present in the
 * raw value.
 *
 * @param {string} raw - Raw column text.
 * @returns {string}
 */
function escapeField(raw) {
  let out = '';
  for (const ch of String(raw)) {
    if (ch === '\\') out += '\\\\';
    else if (ch === '|') out += '\\|';
    else if (ch === '\n') out += '\\n';
    else out += ch;
  }
  return out;
}

/**
 * Serializes a canonical field value into its wire column text, bare for simple scalars
 * (numbers, short identifiers) and as compact JSON for `scope`/`constraints`/`findings`
 * arrays and non-scalar `issue` values, so embedded commas/colons inside those values never
 * split a column on decode.
 *
 * @param {string} field - Canonical field name.
 * @param {*} value - Value to serialize, or `undefined` for an absent column.
 * @returns {string}
 */
function serializeColumn(field, value) {
  if (value === undefined || value === null) return '';
  if (JSON_COLUMNS.has(field)) return JSON.stringify(value);
  if (field === 'issue' && Array.isArray(value)) return JSON.stringify(value);
  return String(value);
}

/**
 * Parses a decoded (already-unescaped) column back into its canonical field value.
 *
 * @param {string} field - Canonical field name.
 * @param {string} text - Decoded column text (empty string means "absent").
 * @returns {*} Parsed value, or `undefined` when the column was empty.
 */
function parseColumn(field, text) {
  if (text === '') return undefined;
  if (JSON_COLUMNS.has(field)) return JSON.parse(text);
  if (field === 'issue') {
    if (text.startsWith('[')) return JSON.parse(text);
    const n = Number(text);
    return Number.isNaN(n) ? text : n;
  }
  if (field === 'pr') {
    const n = Number(text);
    return Number.isNaN(n) ? text : n;
  }
  return text;
}

/**
 * Splits a raw wire line into its unescaped columns in a single left-to-right pass,
 * failing closed (rather than guessing) on an invalid escape sequence or an unescaped
 * literal newline byte, since either indicates the line was not produced by `encode()`.
 *
 * @param {string} wireText - Raw wire line, including the leading `!p1` tag.
 * @returns {{ ok: true, columns: string[] } | { ok: false, error: string }}
 */
function splitEscapedColumns(wireText) {
  const columns = [];
  let current = '';
  for (let i = 0; i < wireText.length; i++) {
    const ch = wireText[i];
    if (ch === '\\') {
      const next = wireText[i + 1];
      if (next === '\\') {
        current += '\\';
        i += 1;
      } else if (next === '|') {
        current += '|';
        i += 1;
      } else if (next === 'n') {
        current += '\n';
        i += 1;
      } else {
        return { ok: false, error: `Invalid escape sequence "\\${next === undefined ? '(end of input)' : next}"` };
      }
      continue;
    }
    if (ch === '\n' || ch === '\r') {
      return { ok: false, error: 'Unescaped literal newline byte in wire text' };
    }
    if (ch === '|') {
      columns.push(current);
      current = '';
      continue;
    }
    current += ch;
  }
  columns.push(current);
  return { ok: true, columns };
}

/**
 * Renders a deterministic, human-auditable one-line summary of a canonical message —
 * the same shape every time for the same message, independent of wire-encoding concerns.
 *
 * @param {object} message - Canonical semantic message.
 * @returns {string}
 */
function renderHumanAuditText(message) {
  return formatHumanAuditText(message);
}

class PositionalCompactCodec extends BaseCodec {
  /**
   * Returns codec identity and capabilities.
   *
   * @returns {object}
   */
  capabilities() {
    return {
      id: 'positional-compact-v1',
      schemaVersion: '1.0.0',
      description: 'Fixed 17-column pipe-delimited positional tuple with deterministic escaping (formalizes the emergent AI-invented shorthand)',
      supportsDeltas: false,
      supportsArtifactRefs: false,
      requiresSharedState: false,
      losslessRoundTrip: true
    };
  }

  /**
   * Encodes a canonical message into the fixed 17-column positional wire line.
   *
   * @param {object} message - Canonical semantic message.
   * @param {object} [context={}] - Unused; present for `BaseCodec` interface parity.
   * @returns {object}
   */
  encode(message, context = {}) {
    if (!message || typeof message !== 'object') {
      throw new Error('PositionalCompactCodec.encode requires a message object');
    }

    const columns = COLUMNS.map((field) => escapeField(serializeColumn(field, message[field])));
    const wireText = [VERSION_TAG, ...columns].join('|');

    return {
      codec: 'positional-compact-v1',
      schemaVersion: '1.0.0',
      payload: wireText,
      wireText,
      humanAuditText: renderHumanAuditText(message),
      metadata: {
        columnCount: TOTAL_COLUMNS
      }
    };
  }

  /**
   * Decodes a positional wire line back into a canonical semantic message, failing closed
   * on a column-count mismatch or malformed escape sequence rather than guessing a shape.
   *
   * @param {object|string} envelopeOrWireText - Envelope or raw wire line.
   * @param {object} [context={}] - Unused; present for `BaseCodec` interface parity.
   * @returns {object}
   */
  decode(envelopeOrWireText, context = {}) {
    const wireText =
      typeof envelopeOrWireText === 'string'
        ? envelopeOrWireText
        : envelopeOrWireText && typeof envelopeOrWireText.wireText === 'string'
          ? envelopeOrWireText.wireText
          : null;

    if (!wireText || typeof wireText !== 'string') {
      return {
        ok: false,
        message: null,
        errors: ['PositionalCompactCodec.decode requires a non-empty wire line'],
        warnings: []
      };
    }

    const split = splitEscapedColumns(wireText.trim());
    if (!split.ok) {
      return {
        ok: false,
        message: null,
        errors: [`PositionalCompactCodec: ${split.error}`],
        warnings: []
      };
    }

    if (split.columns.length !== TOTAL_COLUMNS) {
      return {
        ok: false,
        message: null,
        errors: [
          `PositionalCompactCodec: column-count mismatch — expected ${TOTAL_COLUMNS} columns (tag + ${COLUMNS.length} fields), got ${split.columns.length}`
        ],
        warnings: []
      };
    }

    const [tag, ...fieldColumns] = split.columns;
    if (tag !== VERSION_TAG) {
      return {
        ok: false,
        message: null,
        errors: [`PositionalCompactCodec: unsupported version tag "${tag}" (expected "${VERSION_TAG}")`],
        warnings: []
      };
    }

    const message = {};
    for (let i = 0; i < COLUMNS.length; i++) {
      const field = COLUMNS[i];
      try {
        const value = parseColumn(field, fieldColumns[i]);
        if (value !== undefined) message[field] = value;
      } catch (err) {
        return {
          ok: false,
          message: null,
          errors: [`PositionalCompactCodec: failed to parse column "${field}": ${err.message}`],
          warnings: []
        };
      }
    }

    return {
      ok: true,
      message,
      errors: [],
      warnings: []
    };
  }
}

module.exports = {
  PositionalCompactCodec,
  renderHumanAuditText,
  escapeField,
  splitEscapedColumns,
  COLUMNS
};
