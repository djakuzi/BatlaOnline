import type { iProbeReport, iProbeResult, tEndpoint } from '../../../contracts/api';

const ORIGIN = 'https://batla-online.com';
const TIMEOUT_MS = 10_000;
const MAX_BYTES = 1_000_000;
const MIN_INTERVAL_MS = 60_000;

export function parseQuery(value: unknown): string {
  if (typeof value !== 'string') throw new Error('Invalid search query');
  const query = value.trim();
  if (query && (query.length < 2 || query.length > 40 || [...query].some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127))) {
    throw new Error('Invalid search query');
  }
  return query;
}

export function describeShape(value: unknown, depth = 0): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) {
    if (depth >= 3 || !value.length) return 'array';
    return 'array<' + describeShape(value[0], depth + 1) + '>';
  }
  if (typeof value !== 'object') return typeof value;
  if (depth >= 3) return 'object';
  const fields = Object.entries(value as Record<string, unknown>).slice(0, 20);
  return '{ ' + fields.map(([key, item]) => {
    const safeKey = /^[a-zA-Z_][a-zA-Z0-9_]{0,39}$/.test(key) ? key : '[dynamic key]';
    return safeKey + ': ' + describeShape(item, depth + 1);
  }).join(', ') + ' }';
}

async function readJson(response: Response): Promise<unknown> {
  const reader = response.body?.getReader();
  if (!reader) throw new SyntaxError('Empty body');
  const decoder = new TextDecoder();
  let total = 0;
  let text = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_BYTES) throw new RangeError('Response too large');
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    return JSON.parse(text) as unknown;
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}

function retryDelay(value: string | null, now: number): number {
  if (!value) return MIN_INTERVAL_MS;
  const seconds = /^\d+$/.test(value) ? Number(value) : (Date.parse(value) - now) / 1000;
  return Number.isFinite(seconds) ? Math.max(MIN_INTERVAL_MS, Math.min(seconds * 1000, 8_640_000_000_000_000 - now)) : MIN_INTERVAL_MS;
}

export class ApiProbe {
  private pending: Promise<iProbeReport> | null = null;
  private nextAllowed = 0;
  private last: iProbeReport | null = null;

  constructor(private readonly request: typeof fetch = fetch) {}

  getReportText(): string | null {
    return this.last ? JSON.stringify(this.last, null, 2) : null;
  }

  run(input: unknown): Promise<iProbeReport> {
    const query = parseQuery(input);
    if (this.pending) return this.pending;
    if (Date.now() < this.nextAllowed && this.last) {
      this.last = { ...this.last, retryAfterSeconds: Math.ceil((this.nextAllowed - Date.now()) / 1000) };
      return Promise.resolve(this.last);
    }
    this.nextAllowed = Date.now() + MIN_INTERVAL_MS;
    this.pending = this.collect(query).then((report) => {
      this.last = report;
      return report;
    }).finally(() => {
      this.pending = null;
    });
    return this.pending;
  }

  private async collect(query: string): Promise<iProbeReport> {
    const endpoints: [tEndpoint, string][] = [['ping', '/api/ping'], ['rooms', '/api/rooms']];
    if (query) endpoints.push(['players', '/api/players?' + new URLSearchParams({ q: query }).toString()]);
    const results: iProbeResult[] = [];
    for (const [endpoint, path] of endpoints) {
      const started = Date.now();
      const signal = AbortSignal.timeout(TIMEOUT_MS);
      const result: iProbeResult = { endpoint, status: null, durationMs: 0, error: null, shape: null };
      try {
        const response = await this.request(new URL(path, ORIGIN), {
          method: 'GET',
          credentials: 'omit',
          redirect: 'error',
          signal,
          headers: { Accept: 'application/json' },
        });
        result.status = response.status;
        if (!response.ok) {
          result.error = 'http';
          if (response.status === 429 || response.status === 503) {
            this.nextAllowed = Math.max(this.nextAllowed, Date.now() + retryDelay(response.headers.get('Retry-After'), Date.now()));
          }
          await response.body?.cancel();
        } else if (endpoint === 'ping') {
          await response.body?.cancel();
        } else {
          result.shape = describeShape(await readJson(response));
        }
      } catch (error) {
        result.error = signal.aborted ? 'timeout' : error instanceof RangeError ? 'too-large' : error instanceof SyntaxError ? 'invalid-json' : 'network';
      }
      result.durationMs = Date.now() - started;
      results.push(result);
      if (result.status === 429 || result.status === 503) break;
    }
    return { checkedAt: new Date().toISOString(), results, retryAfterSeconds: Math.max(0, Math.ceil((this.nextAllowed - Date.now()) / 1000)) };
  }
}
