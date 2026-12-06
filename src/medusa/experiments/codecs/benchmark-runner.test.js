'use strict';

const { stabilizeBenchmarkReport } = require('../../../../benchmarks/agent-communication/run-benchmark');

describe('stabilizeBenchmarkReport', () => {
  test('preserves volatile timings and timestamp for the same codec set', () => {
    const current = {
      generatedAt: '2026-12-05T12:00:00.000Z',
      comparisons: { codec: { totalCpuLatencyUs: 99, outputTokens: 10 } },
      byCodec: {
        codec: {
          scenarios: [{ metrics: { encodeLatencyUs: 50, outputTokens: 10 }, turns: [{ encodeUs: 25 }] }]
        }
      }
    };
    const previous = {
      generatedAt: '2026-12-04T12:00:00.000Z',
      comparisons: { codec: { totalCpuLatencyUs: 7, outputTokens: 8 } },
      byCodec: {
        codec: {
          scenarios: [{ metrics: { encodeLatencyUs: 5, outputTokens: 8 }, turns: [{ encodeUs: 2 }] }]
        }
      }
    };

    expect(stabilizeBenchmarkReport(current, previous)).toEqual({
      generatedAt: '2026-12-04T12:00:00.000Z',
      comparisons: { codec: { totalCpuLatencyUs: 7, outputTokens: 10 } },
      byCodec: {
        codec: {
          scenarios: [{ metrics: { encodeLatencyUs: 5, outputTokens: 10 }, turns: [{ encodeUs: 2 }] }]
        }
      }
    });
  });

  test('keeps a fresh timestamp when the codec set changes', () => {
    const current = {
      generatedAt: '2026-12-05T12:00:00.000Z',
      byCodec: { baseline: {}, added: {} }
    };
    const previous = {
      generatedAt: '2026-12-04T12:00:00.000Z',
      byCodec: { baseline: {} }
    };

    expect(stabilizeBenchmarkReport(current, previous).generatedAt).toBe('2026-12-05T12:00:00.000Z');
  });
});
