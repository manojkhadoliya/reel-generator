import type { FC } from "react";
import type { IconName } from "./icons";
import type { ArrowState, NodeRole, NodeState } from "./theme";

export interface DiagramNodeSpec {
  role: NodeRole;
  label: string;
  /** Icon shown on the card; defaults to one picked by role. */
  icon?: IconName;
  subLabel?: string;
  x: number;
  y: number;
}

export interface DiagramArrowSpec {
  from: string;
  to: string;
  label?: string;
  /** Vertical pixel offset for the label, so two arrows between the same pair of nodes don't collide. */
  labelOffsetY?: number;
  /**
   * Horizontal pixel offset for the label. Set it (e.g. 20) on vertical arrows so the label sits
   * beside the line instead of being struck through by it; the label is then left-aligned.
   */
  labelOffsetX?: number;
}

export interface DiagramStateConfig {
  /** Node ids visible at this state (cumulative snapshot, not a diff from the previous state). */
  nodes: string[];
  /** Arrow ids visible at this state. */
  arrows: string[];
  nodeState?: Record<string, NodeState>;
  arrowState?: Record<string, ArrowState>;
}

export interface DiagramProps {
  /** State key within this diagram's own STATES map (the part after "<diagramId>:" in Beat.visual.diagramState). */
  state: string;
  /** Kept for compatibility; animation timing now comes from the beat-relative frame. */
  progress?: number;
  highlightNodes?: string[];
  /** The previous beat's state in the same diagram: what's already on the board, so it isn't redrawn. */
  prevState?: string;
  /** Show the state fully drawn with no entrance animation (e.g. behind the intro title card). */
  instant?: boolean;
}

export type DiagramComponent = FC<DiagramProps>;
