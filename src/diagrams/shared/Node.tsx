import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ICONS, ROLE_ICONS, type IconName } from "./icons";
import { theme, withAlpha, type NodeRole, type NodeState } from "./theme";

export interface NodeProps {
  label: string;
  subLabel?: string;
  role: NodeRole;
  icon?: IconName;
  state?: NodeState;
  x: number;
  y: number;
  /**
   * Beat-relative frame at which the node pops in. Undefined means it was already on the board in
   * the previous beat, so it stays put instead of re-animating.
   */
  enterFrame?: number;
}

/** A glass card with an icon badge. Active nodes "breathe" so the eye knows where to look. */
export function Node({ label, subLabel, role, icon, state = "idle", x, y, enterFrame }: NodeProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { nodeWidth: w, nodeHeight: h, nodeRadius } = theme.layout;
  const colors = theme.colors.node[role];
  const stateStyle = theme.colors.state[state];
  const color = stateStyle.accent ?? colors.stroke;
  const Icon = ICONS[icon ?? ROLE_ICONS[role]];

  const pop =
    enterFrame === undefined ? 1 : spring({ frame: frame - enterFrame, fps, config: theme.spring.node });
  const scale = interpolate(pop, [0, 1], [0.6, 1]);
  const lift = interpolate(pop, [0, 1], [40, 0]);
  const breathe = stateStyle.glow ? 0.75 + 0.25 * Math.sin((frame / fps) * Math.PI * 1.6) : 0;
  const glow = stateStyle.glow * breathe;
  const dimmed = state === "idle";

  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        transform: `translateY(${lift}px) scale(${scale})`,
        opacity: Math.min(1, pop * 1.4),
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        borderRadius: nodeRadius,
        background: `linear-gradient(155deg, ${withAlpha(color, dimmed ? 0.08 : 0.2)} 0%, ${withAlpha(color, 0)} 60%), ${colors.fill}`,
        border: `2px solid ${withAlpha(color, dimmed ? 0.35 : 0.95)}`,
        boxShadow: glow
          ? `0 0 ${glow}px ${withAlpha(color, 0.55)}, inset 0 0 24px ${withAlpha(color, 0.12)}`
          : `0 10px 30px ${theme.colors.shadow}`,
      }}
    >
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 18,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: withAlpha(color, dimmed ? 0.1 : 0.18),
          border: `1px solid ${withAlpha(color, dimmed ? 0.25 : 0.5)}`,
        }}
      >
        <Icon size={30} color={withAlpha(color, dimmed ? 0.6 : 1)} strokeWidth={2.2} />
      </div>
      <div
        style={{
          color: dimmed ? theme.colors.textMuted : colors.label,
          fontFamily: theme.font.family,
          fontWeight: theme.font.nodeLabel.weight,
          fontSize: theme.font.nodeLabel.size,
          lineHeight: 1.1,
          textAlign: "center",
          padding: "0 10px",
        }}
      >
        {label}
      </div>
      {subLabel && (
        <div
          style={{
            color: theme.colors.textMuted,
            fontFamily: theme.font.family,
            fontWeight: theme.font.nodeSubLabel.weight,
            fontSize: theme.font.nodeSubLabel.size,
            lineHeight: 1.1,
            textAlign: "center",
            padding: "0 14px",
          }}
        >
          {subLabel}
        </div>
      )}
    </div>
  );
}
