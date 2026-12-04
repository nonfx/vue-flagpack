// Flags with a distinctive canton or hoist device keep the left edge in the circular crop.
const HOIST = new Set([
  'US', 'MY', 'AU', 'NZ', 'GR', 'TW', 'SE', 'NO', 'DK', 'AE', 'BD',
  'US-GA', 'US-HI', 'US-MN', 'US-NC', 'US-NV', 'US-OH', 'US-TX',
]);

export function circleCrop(svgRoot: string, code: string): string {
  return svgRoot.replace(/viewBox="([\d. -]+)"/, (_, box: string) => {
    const [x, y, width, height] = box.trim().split(/\s+/).map(Number);
    const offset = HOIST.has(code.toUpperCase()) ? 0 : (width - height) / 2;
    return `viewBox="${x + offset} ${y} ${height} ${height}"`;
  });
}
