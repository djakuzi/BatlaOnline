import { describe, expect, it } from 'vitest';
import { getGameBounds } from '../contracts/layout';

describe('game viewport', () => {
  it('reserves the sidebar, toolbar and statusbar', () => {
    expect(getGameBounds(1280, 800, false)).toEqual({ x: 216, y: 64, width: 1064, height: 704 });
  });
  it('fills the content area in HTML fullscreen', () => {
    expect(getGameBounds(1280, 800, true)).toEqual({ x: 0, y: 0, width: 1280, height: 800 });
  });
  it('never returns negative dimensions', () => {
    expect(getGameBounds(50, 20, false)).toMatchObject({ width: 0, height: 0 });
  });
});
