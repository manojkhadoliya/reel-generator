import { devanagariFontFamily, handFontFamily, uiFontFamily } from "./fonts";

export const theme = {
  colors: {
    // Backgrounds are the bright gradients in palettes.ts; everything on top is white + dark ink.
    surface: "#FFFFFF",
    text: "#1E1B4B",
    textMuted: "#475569",
    caption: "#1E1B4B",
    captionBg: "rgba(255,255,255,0.92)",
    gridDot: "rgba(255,255,255,0.35)",
    shadow: "rgba(49,46,129,0.20)",
    /** Outline painted under arrow labels so they read over any gradient or line. */
    labelHalo: "#FFFFFF",
    /** The "teacher's marker" that circles whatever the narration is talking about. */
    marker: "#C026D3",
    node: {
      client: { fill: "#FFFFFF", stroke: "#0284C7", label: "#1E1B4B" },
      server: { fill: "#FFFFFF", stroke: "#059669", label: "#1E1B4B" },
      db: { fill: "#FFFFFF", stroke: "#D97706", label: "#1E1B4B" },
      token: { fill: "#FFFFFF", stroke: "#7C3AED", label: "#1E1B4B" },
    },
    state: {
      idle: { fillOpacity: 0.6, strokeOpacity: 0.4, glow: 0, accent: null as string | null },
      active: { fillOpacity: 1, strokeOpacity: 1, glow: 28, accent: null as string | null },
      success: { fillOpacity: 1, strokeOpacity: 1, glow: 28, accent: "#059669" as string | null },
      error: { fillOpacity: 1, strokeOpacity: 1, glow: 28, accent: "#DC2626" as string | null },
    },
    arrow: {
      idle: "#64748B",
      active: "#2563EB",
      success: "#047857",
      error: "#DC2626",
    },
  },
  font: {
    // Fonts are bundled through @remotion/google-fonts so renders don't depend on the host. The
    // Devanagari fallback covers Hindi captions.
    family: `'${uiFontFamily}', 'Segoe UI', '${devanagariFontFamily}', sans-serif`,
    /** Handwritten face for arrow labels, like notes chalked on a board. */
    hand: `'${handFontFamily}', 'Segoe Print', cursive`,
    caption: { size: 52, weight: 700, lineHeight: 1.25 },
    nodeLabel: { size: 26, weight: 700 },
    nodeSubLabel: { size: 18, weight: 500 },
    arrowLabel: { size: 34, weight: 700 },
  },
  layout: {
    width: 1080,
    height: 1920,
    fps: 30,
    nodeWidth: 240,
    nodeHeight: 150,
    nodeRadius: 24,
    stagePadding: 96,
    captionBottomOffset: 220,
  },
  spring: {
    node: { damping: 14, mass: 0.6 },
    arrow: { damping: 200 },
  },
} as const;

export type NodeRole = keyof typeof theme.colors.node;
export type NodeState = keyof typeof theme.colors.state;
export type ArrowState = keyof typeof theme.colors.arrow;

/** "#22D3EE" + 0.2 -> "rgba(34,211,238,0.2)". */
export function withAlpha(hex: string, alpha: number): string {
  const value = Number.parseInt(hex.slice(1), 16);
  return `rgba(${(value >> 16) & 255},${(value >> 8) & 255},${value & 255},${alpha})`;
}
