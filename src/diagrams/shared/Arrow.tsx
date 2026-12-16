import { Easing, interpolate, useCurrentFrame } from "remotion";
import { theme, withAlpha, type ArrowState } from "./theme";

export const ARROW_DRAW_FRAMES = 18;
const LABEL_WRITE_FRAMES = 20;
const PACKET_PERIOD_FRAMES = 42;
/** Gap between the arrow's ends and the node cards, so arrowheads stay visible. */
const EDGE_GAP = 12;
/** How long ago an arrow carried over from the previous beat counts as having been drawn. */
const ALREADY_DRAWN_FRAMES = 1_000;

export interface ArrowProps {
  /** Centres of the two nodes; the arrow is trimmed to the card edges. */
  from: { x: number; y: number };
  to: { x: number; y: number };
  state?: ArrowState;
  label?: string;
  /** Vertical pixel offset for the label, so two arrows between the same pair of nodes don't collide. */
  labelOffsetY?: number;
  /** Horizontal pixel offset for the label; when set, the label is left-aligned at that offset. */
  labelOffsetX?: number;
  /**
   * Beat-relative frame at which the arrow starts drawing itself. Undefined means it was already
   * on the board in the previous beat, so it appears fully drawn.
   */
  drawFrame?: number;
}

/** Distance from a card's centre to its edge along the unit direction (ux, uy). */
function edgeDistance(ux: number, uy: number): number {
  const halfW = theme.layout.nodeWidth / 2;
  const halfH = theme.layout.nodeHeight / 2;
  const tx = ux === 0 ? Infinity : halfW / Math.abs(ux);
  const ty = uy === 0 ? Infinity : halfH / Math.abs(uy);
  return Math.min(tx, ty) + EDGE_GAP;
}

/**
 * An arrow that draws itself like a pen stroke, then carries a glowing "packet" along it on a
 * loop. Its label is handwritten letter by letter once the stroke lands.
 */
export function Arrow({ from, to, state = "active", label, labelOffsetY = -14, labelOffsetX, drawFrame }: ArrowProps) {
  const frame = useCurrentFrame();
  const color = theme.colors.arrow[state];

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  const ux = dx / length;
  const uy = dy / length;
  const trim = edgeDistance(ux, uy);
  const start = { x: from.x + ux * trim, y: from.y + uy * trim };
  const end = { x: to.x - ux * trim, y: to.y - uy * trim };
  const visibleLength = Math.max(0, length - 2 * trim);

  // An arrow already on the board counts as drawn long ago. Keep this finite: packet and label
  // timing do arithmetic on it, and Infinity % n is NaN, which breaks the SVG coordinates.
  const sinceDraw = drawFrame === undefined ? frame + ALREADY_DRAWN_FRAMES : frame - drawFrame;
  const draw = interpolate(sinceDraw, [0, ARROW_DRAW_FRAMES], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  if (draw <= 0) return null;

  const tip = { x: start.x + (end.x - start.x) * draw, y: start.y + (end.y - start.y) * draw };
  // Grow the head with the stroke so a barely-started arrow isn't just a floating arrowhead.
  const head = Math.min(18, visibleLength * draw * 0.6);
  const headPoints = [
    `${tip.x},${tip.y}`,
    `${tip.x - ux * head - uy * head * 0.6},${tip.y - uy * head + ux * head * 0.6}`,
    `${tip.x - ux * head + uy * head * 0.6},${tip.y - uy * head - ux * head * 0.6}`,
  ].join(" ");

  // Packet: loops once the stroke has landed; skipped on idle (inactive) arrows.
  const sinceLanded = sinceDraw - ARROW_DRAW_FRAMES;
  const showPacket = state !== "idle" && sinceLanded >= 0 && visibleLength > 60;
  const packetT = showPacket ? (sinceLanded % PACKET_PERIOD_FRAMES) / PACKET_PERIOD_FRAMES : 0;
  const packetOpacity = interpolate(packetT, [0, 0.12, 0.85, 1], [0, 1, 1, 0]);
  const packet = { x: start.x + (end.x - start.x) * packetT, y: start.y + (end.y - start.y) * packetT };

  const written =
    label === undefined
      ? 0
      : Math.round(
          interpolate(sinceLanded, [0, LABEL_WRITE_FRAMES], [0, label.length], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        );
  const midX = (start.x + end.x) / 2;
  // Labels on near-vertical arrows go beside the line unless the diagram placed them explicitly.
  const besideOffset = labelOffsetX ?? (Math.abs(uy) > 0.85 ? 20 : undefined);
  const midY = (start.y + end.y) / 2;
  const glowId = `glow-${state}`;

  return (
    <svg
      style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}
      width={1}
      height={1}
    >
      <defs>
        <filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <line
        x1={start.x}
        y1={start.y}
        x2={tip.x}
        y2={tip.y}
        stroke={withAlpha(color, 0.25)}
        strokeWidth={14}
        strokeLinecap="round"
      />
      <line x1={start.x} y1={start.y} x2={tip.x} y2={tip.y} stroke={color} strokeWidth={5} strokeLinecap="round" />
      <polygon points={headPoints} fill={color} strokeLinejoin="round" />
      {showPacket && (
        <circle cx={packet.x} cy={packet.y} r={9} fill="#FFFFFF" opacity={packetOpacity} filter={`url(#${glowId})`} stroke={color} strokeWidth={4} />
      )}
      {label && written > 0 && (
        <text
          x={midX + (besideOffset ?? 0)}
          y={midY + labelOffsetY}
          fill={withAlpha(color, 1)}
          fontFamily={theme.font.hand}
          fontSize={theme.font.arrowLabel.size}
          fontWeight={theme.font.arrowLabel.weight}
          textAnchor={besideOffset === undefined ? "middle" : "start"}
          dominantBaseline="middle"
          // A white outline painted under the text masks any line crossing the label.
          stroke={theme.colors.labelHalo}
          strokeWidth={10}
          strokeLinejoin="round"
          paintOrder="stroke"
        >
          {label.slice(0, written)}
        </text>
      )}
    </svg>
  );
}
