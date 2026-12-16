import { Easing, interpolate, useCurrentFrame } from "remotion";
import { theme } from "./theme";

const DRAW_FRAMES = 20;
const SEGMENTS = 64;

/**
 * A hand-drawn marker loop around a node, the way a teacher circles the thing they're explaining.
 * The wobble is deterministic (seeded per node) so every render of a frame is identical.
 */
export function MarkerCircle({ x, y, drawFrame, seed }: { x: number; y: number; drawFrame: number; seed: number }) {
  const frame = useCurrentFrame();
  const draw = interpolate(frame - drawFrame, [0, DRAW_FRAMES], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  if (draw <= 0) return null;

  const rx = theme.layout.nodeWidth / 2 + 30;
  const ry = theme.layout.nodeHeight / 2 + 26;
  // Start a little before the top, and overshoot past a full turn like a real pen loop.
  const startAngle = -Math.PI / 2 - 0.5 + (seed % 5) * 0.12;
  const sweep = Math.PI * 2 + 0.55;
  const points: string[] = [];
  for (let i = 0; i <= SEGMENTS; i++) {
    const t = i / SEGMENTS;
    const angle = startAngle + sweep * t;
    const wobble = 1 + 0.035 * Math.sin(angle * 3 + seed) + 0.04 * t;
    points.push(`${(x + Math.cos(angle) * rx * wobble).toFixed(1)},${(y + Math.sin(angle) * ry * wobble).toFixed(1)}`);
  }
  const path = `M ${points.join(" L ")}`;
  const approxLength = Math.PI * (rx + ry) * 1.15;

  return (
    <svg
      style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}
      width={1}
      height={1}
    >
      <path
        d={path}
        fill="none"
        stroke={theme.colors.marker}
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={approxLength}
        strokeDashoffset={approxLength * (1 - draw)}
        opacity={0.9}
      />
    </svg>
  );
}
