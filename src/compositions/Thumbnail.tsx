import { AbsoluteFill } from "remotion";
import { z } from "zod";
import { theme } from "../diagrams/shared/theme";
import { ReelScriptSchema } from "../pipeline/types";
import { Board } from "./Board";
import { BrandWatermark } from "./BrandWatermark";
import { DIAGRAM_REGISTRY } from "./DiagramStage";

export const thumbnailPropsSchema = z.object({
  script: ReelScriptSchema,
});

export type ThumbnailProps = z.infer<typeof thumbnailPropsSchema>;

/** Picks the first beat with a diagram to represent the topic; falls back to no backdrop. */
function findRepresentativeDiagram(script: ThumbnailProps["script"]) {
  const beat = script.beats.find((b) => b.visual.type === "diagram");
  if (!beat || beat.visual.type !== "diagram") return null;
  const [diagramId, stateKey] = beat.visual.diagramState.split(":");
  const Diagram = DIAGRAM_REGISTRY[diagramId];
  if (!Diagram || !stateKey) return null;
  return { Diagram, stateKey, highlightNodes: beat.visual.highlightNodes };
}

export function Thumbnail({ script }: ThumbnailProps) {
  const representative = findRepresentativeDiagram(script);

  return (
    <AbsoluteFill>
      <Board slug={script.slug} />
      {representative && (
        <AbsoluteFill style={{ opacity: 0.35 }}>
          <representative.Diagram
            state={representative.stateKey}
            instant
            highlightNodes={representative.highlightNodes}
          />
        </AbsoluteFill>
      )}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(to top, rgba(255,255,255,0.85) 15%, rgba(255,255,255,0) 60%)",
        }}
      />
      <BrandWatermark />
      <div
        style={{
          position: "absolute",
          left: theme.layout.stagePadding,
          right: theme.layout.stagePadding,
          bottom: theme.layout.stagePadding,
          textAlign: "center",
        }}
      >
        <span
          style={{
            color: theme.colors.text,
            fontFamily: theme.font.family,
            fontWeight: theme.font.caption.weight,
            fontSize: 84,
            lineHeight: 1.15,
            textWrap: "balance",
          }}
        >
          {/* Non-breaking hyphens keep terms like "Wi-Fi" on one line. */}
          {script.topic.replaceAll("-", "\u2011")}
        </span>
      </div>
    </AbsoluteFill>
  );
}
