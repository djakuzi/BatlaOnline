import { describe, expect, it } from 'vitest';
import { isGameUrl, isShellUrl } from '../electron/main/security';

describe('game navigation', () => {
  it('allows only exact HTTPS game origins', () => {
    expect(isGameUrl('https://batla-online.com/play')).toBe(true);
    expect(isGameUrl('https://ru.batla-online.com/game/?embed=1')).toBe(true);
    for (const url of ['http://batla-online.com', 'https://batla-online.com.evil.example', 'https://evil.example/?batla-online.com', 'https://user@batla-online.com', 'https://batla-online.com:444', 'javascript:alert(1)', 'blob:https://batla-online.com/test', 'https://batla-online.com@other.example/', 'invalid']) {
      expect(isGameUrl(url)).toBe(false);
    }
  });
});

describe('shell navigation', () => {
  it('allows the exact dev origin and entry', () => {
    expect(isShellUrl('http://127.0.0.1:5173/#/play', '', true)).toBe(true);
    expect(isShellUrl('http://127.0.0.1:5174/', '', true)).toBe(false);
    expect(isShellUrl('http://127.0.0.1:5173/other', '', true)).toBe(false);
  });
  it('allows only the packaged entry file', () => {
    expect(isShellUrl('file:///tmp/batla/index.html#/play', '/tmp/batla/index.html', false)).toBe(true);
    expect(isShellUrl('file:///tmp/batla/other.html', '/tmp/batla/index.html', false)).toBe(false);
    expect(isShellUrl('https://batla-online.com/play', '/tmp/batla/index.html', false)).toBe(false);
    expect(isShellUrl('file:///tmp/batla/index.html?override=1', '/tmp/batla/index.html', false)).toBe(false);
  });
});
