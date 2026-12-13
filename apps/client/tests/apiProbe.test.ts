import { describe, expect, it, vi } from 'vitest';
import { ApiProbe, describeShape, parseQuery } from '../electron/plugin/api/probe';

describe('API probe', () => {
  it('describes types without retaining string values', () => {
    expect(describeShape({ rooms: [{ nickname: 'private value', count: 3 }] })).toBe('{ rooms: array<{ nickname: string, count: number }> }');
    expect(describeShape([])).toBe('array');
  });

  it('validates search input', () => {
    expect(parseQuery(' test ')).toBe('test');
    expect(parseQuery('')).toBe('');
    expect(() => parseQuery(123)).toThrow();
    expect(() => parseQuery('a')).toThrow();
    expect(() => parseQuery('a'.repeat(41))).toThrow();
  });

  it('uses fixed routes and omits credentials; reuses the recent result', async () => {
    const request = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response('{"rooms":[]}'))
      .mockResolvedValueOnce(new Response('[]'));
    const probe = new ApiProbe(request);
    expect(probe.getReportText()).toBeNull();
    const report = await probe.run('a&b');
    expect(JSON.parse(probe.getReportText() ?? 'null')).toEqual(report);
    expect(report.results.map((r) => r.status)).toEqual([204, 200, 200]);
    expect(String(request.mock.calls[2]?.[0])).toBe('https://batla-online.com/api/players?q=a%26b');
    expect(request.mock.calls[0]?.[1]).toMatchObject({ credentials: 'omit', redirect: 'error' });
    const cached = await probe.run('a&b');
    expect(JSON.parse(probe.getReportText() ?? 'null')).toEqual(cached);
    expect(request).toHaveBeenCalledTimes(3);
  });

  it('stops after rate limiting', async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 429, headers: { 'Retry-After': '120' } }));
    const probe = new ApiProbe(request);
    const report = await probe.run('');
    expect(report.results[0]?.error).toBe('http');
    expect(report.retryAfterSeconds).toBeGreaterThanOrEqual(119);
    expect(request).toHaveBeenCalledTimes(1);
  });

  it('reports invalid JSON and network failures without returning body or error text', async () => {
    const request = vi.fn<typeof fetch>()
      .mockRejectedValueOnce(new Error('secret'))
      .mockResolvedValueOnce(new Response('<html>'));
    const report = await new ApiProbe(request).run('');
    expect(report.results.map((r) => r.error)).toEqual(['network', 'invalid-json']);
    expect(JSON.stringify(report)).not.toContain('secret');
  });
  it('deduplicates concurrent series', async () => {
    const request = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response('[]'));
    const probe = new ApiProbe(request);
    const first = probe.run('');
    const second = probe.run('');
    expect(first).toBe(second);
    await first;
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('rejects oversized JSON without storing its content', async () => {
    const request = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response('x'.repeat(1_000_001)));
    const report = await new ApiProbe(request).run('');
    expect(report.results[1]).toMatchObject({ error: 'too-large', shape: null });
  });

  it('stops on 503 and honors an HTTP-date Retry-After', async () => {
    const retry = new Date(Date.now() + 180_000).toUTCString();
    const request = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 503, headers: { 'Retry-After': retry } }));
    const report = await new ApiProbe(request).run('');
    expect(request).toHaveBeenCalledTimes(1);
    expect(report.retryAfterSeconds).toBeGreaterThanOrEqual(178);
  });
});
