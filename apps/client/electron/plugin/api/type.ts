export type tEndpoint = 'ping' | 'rooms' | 'players';
export type tProbeError = 'timeout' | 'network' | 'http' | 'invalid-json' | 'too-large';

export interface iProbeResult {
  endpoint: tEndpoint;
  status: number | null;
  durationMs: number;
  error: tProbeError | null;
  shape: string | null;
}

export interface iProbeReport {
  checkedAt: string;
  results: iProbeResult[];
  retryAfterSeconds: number | null;
}

export interface iApiPlugin {
  probe(query: string): Promise<iProbeReport>;
  copyReport(): Promise<boolean>;
}
