import { ARROW_DRAW_FRAMES, Arrow } from "./Arrow";
import { MarkerCircle } from "./MarkerCircle";
import { Node } from "./Node";
import type {
  DiagramArrowSpec,
  DiagramComponent,
  DiagramNodeSpec,
  DiagramProps,
  DiagramStateConfig,
} from "./types";

/** Beat-relative timing of the "teacher at the board" sequence, in frames at 30fps. */
const FIRST_NODE_FRAME = 4;
const NODE_STAGGER = 8;
const ARROW_GAP_AFTER_NODES = 8;
const ARROW_STAGGER = 14;
const MARKER_GAP_AFTER_ARROWS = 6;
const MARKER_STAGGER = 10;
const MIN_MARKER_FRAME = 14;
/** Used when the board should appear finished at once (e.g. the intro title card). */
const INSTANT_FRAME = 100_000;

function seedOf(id: string): number {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) % 997;
  return hash;
}

/**
 * Builds a diagram component from its node, arrow and state maps. Each beat builds on the previous
 * one like a teacher at a board: nodes and arrows already on the board stay put, new nodes pop in
 * one at a time, new arrows draw themselves after that, and the nodes the narration is about get
 * circled with a marker.
 */
export function defineDiagram(
  nodes: Record<string, DiagramNodeSpec>,
  arrows: Record<string, DiagramArrowSpec>,
  states: Record<string, DiagramStateConfig>,
): DiagramComponent {
  return function Diagram({ state, prevState, highlightNodes, instant }: DiagramProps) {
    const config = states[state] ?? states.idle;
    const previous = prevState ? states[prevState] : undefined;
    const previousNodes = new Set(instant ? config.nodes : (previous?.nodes ?? []));
    const previousArrows = new Set(instant ? config.arrows : (previous?.arrows ?? []));

    const newNodes = config.nodes.filter((id) => !previousNodes.has(id));
    const newArrows = config.arrows.filter((id) => !previousArrows.has(id));
    const arrowsStart = FIRST_NODE_FRAME + newNodes.length * NODE_STAGGER + (newNodes.length ? ARROW_GAP_AFTER_NODES : 0);
    const markersStart = Math.max(
      MIN_MARKER_FRAME,
      arrowsStart + (newArrows.length ? (newArrows.length - 1) * ARROW_STAGGER + ARROW_DRAW_FRAMES : 0) + MARKER_GAP_AFTER_ARROWS,
    );
    const highlighted = (highlightNodes ?? []).filter((id) => config.nodes.includes(id));

    return (
      <>
        {config.arrows.map((arrowId) => {
          const spec = arrows[arrowId];
          const from = nodes[spec.from];
          const to = nodes[spec.to];
          const index = newArrows.indexOf(arrowId);
          return (
            <Arrow
              key={arrowId}
              from={{ x: from.x, y: from.y }}
              to={{ x: to.x, y: to.y }}
              state={config.arrowState?.[arrowId] ?? "active"}
              label={spec.label}
              labelOffsetY={spec.labelOffsetY}
              labelOffsetX={spec.labelOffsetX}
              drawFrame={instant ? -INSTANT_FRAME : index === -1 ? undefined : arrowsStart + index * ARROW_STAGGER}
            />
          );
        })}
        {config.nodes.map((nodeId) => {
          const spec = nodes[nodeId];
          const index = newNodes.indexOf(nodeId);
          return (
            <Node
              key={nodeId}
              label={spec.label}
              subLabel={spec.subLabel}
              role={spec.role}
              icon={spec.icon}
              state={config.nodeState?.[nodeId] ?? (highlighted.includes(nodeId) ? "active" : "idle")}
              x={spec.x}
              y={spec.y}
              enterFrame={index === -1 ? undefined : FIRST_NODE_FRAME + index * NODE_STAGGER}
            />
          );
        })}
        {!instant &&
          highlighted.map((nodeId, i) => (
            <MarkerCircle
              key={`marker-${nodeId}`}
              x={nodes[nodeId].x}
              y={nodes[nodeId].y}
              drawFrame={markersStart + i * MARKER_STAGGER}
              seed={seedOf(nodeId)}
            />
          ))}
      </>
    );
  };
}
