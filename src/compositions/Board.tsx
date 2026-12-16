import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { paletteFor, type Palette } from "../diagrams/shared/palettes";
import { theme, withAlpha } from "../diagrams/shared/theme";
import type { Beat } from "../pipeline/types";
import { computeBeatFrameRanges } from "./frameRanges";

const CROSSFADE_FRAMES = 24;

/** One colour combination: four large blobs drifting slowly over a base colour. */
function Mesh({ palette, t, opacity = 1 }: { palette: Palette; t: number; opacity?: number }) {
  const [a, b, c, d] = palette.blobs;
  const blob = (color: string, x: number, y: number) =>
    `radial-gradient(ellipse 85% 55% at ${x}% ${y}%, ${color} 0%, ${withAlpha(color, 0)} 100%)`;

  return (
    <AbsoluteFill
      style={{
        opacity,
        backgroundColor: palette.base,
        backgroundImage: [
          blob(a, 8 + 10 * Math.sin(t * 0.5), 8 + 6 * Math.cos(t * 0.4)),
          blob(b, 95 + 8 * Math.cos(t * 0.45), 28 + 8 * Math.sin(t * 0.35)),
          blob(c, 5 + 10 * Math.cos(t * 0.4), 72 + 7 * Math.sin(t * 0.5)),
          blob(d, 92 + 8 * Math.sin(t * 0.35), 96 + 6 * Math.cos(t * 0.45)),
        ].join(", "),
      }}
    />
  );
}

/**
 * The colourful backdrop every scene is drawn on. Given beats, it crossfades to a new colour
 * combination on each one; without them (covers, title card) it shows the reel's first.
 */
export function Board({ slug, beats = [] }: { slug: string; beats?: Beat[] }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const ranges = computeBeatFrameRanges(beats, fps);
  let index = 0;
  ranges.forEach(({ startFrame }, i) => {
    if (frame >= startFrame) index = i;
  });
  const fade =
    index === 0
      ? 1
      : interpolate(frame - ranges[index].startFrame, [0, CROSSFADE_FRAMES], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill>
      {fade < 1 && <Mesh palette={paletteFor(slug, index - 1)} t={t} />}
      <Mesh palette={paletteFor(slug, index)} t={t} opacity={fade} />
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${theme.colors.gridDot} 2px, transparent 2.5px)`,
          backgroundSize: "44px 44px",
          backgroundPosition: "22px 22px",
        }}
      />
    </AbsoluteFill>
  );
}
