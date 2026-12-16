import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadDevanagari } from "@remotion/google-fonts/NotoSansDevanagari";

/**
 * Registers @font-faces via Remotion's Google Fonts bundle so text renders the same inside the
 * headless-Chromium renderer regardless of which fonts the render host has installed. Imported
 * (for its side effect) through theme.ts.
 */

/** Primary UI face: node labels, captions, titles. */
export const { fontFamily: uiFontFamily } = loadInter("normal", {
  weights: ["500", "600", "700", "800"],
  subsets: ["latin"],
});

/** Handwritten face for arrow labels, so they read like notes written on a board. */
export const { fontFamily: handFontFamily } = loadCaveat("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

/** Covers Hindi (Devanagari) glyphs that Inter lacks. */
export const { fontFamily: devanagariFontFamily } = loadDevanagari("normal", {
  weights: ["400", "600", "700"],
  subsets: ["devanagari"],
});
