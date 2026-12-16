export interface Palette {
  name: string;
  /** Flat colour under the blobs. */
  base: string;
  /** Four blob colours, placed top-left, top-right, bottom-left, bottom-right. */
  blobs: readonly [string, string, string, string];
}

/**
 * Background colour combinations. Keep them bright: cards are white and text is dark ink, so a
 * dark palette here would break contrast.
 */
export const PALETTES: readonly Palette[] = [
  { name: "sunset", base: "#FFD9C7", blobs: ["#FF9E80", "#FFC95C", "#F48FD0", "#BDA0FF"] },
  { name: "aurora", base: "#CFF5EC", blobs: ["#5EE6C5", "#6EC3FF", "#B9A5FF", "#8FF0A4"] },
  { name: "candy", base: "#F6D9FF", blobs: ["#FF9BCB", "#A99BFF", "#7FD3FF", "#FFB59E"] },
  { name: "citrus", base: "#FFF0B8", blobs: ["#FFD34D", "#A6E85F", "#5FE0CF", "#FFA766"] },
  { name: "ocean", base: "#D3E6FF", blobs: ["#6FB8FF", "#62E3E8", "#9C9BFF", "#F5A3E0"] },
];

/** Palette for a reel's nth beat: the slug picks the starting combination, each beat moves on one. */
export function paletteFor(slug: string, beatIndex = 0): Palette {
  let hash = 0;
  for (const char of slug) hash = (hash * 31 + char.charCodeAt(0)) % 9973;
  return PALETTES[(hash + beatIndex) % PALETTES.length];
}
