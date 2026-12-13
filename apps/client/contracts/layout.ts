export const SHELL_LAYOUT = {
  sidebar: 216,
  header: 64,
  footer: 32,
} as const;

export function getGameBounds(width: number, height: number, fullscreen: boolean) {
  const x = fullscreen ? 0 : SHELL_LAYOUT.sidebar;
  const y = fullscreen ? 0 : SHELL_LAYOUT.header;
  const footer = fullscreen ? 0 : SHELL_LAYOUT.footer;
  return { x, y, width: Math.max(0, width - x), height: Math.max(0, height - y - footer) };
}
