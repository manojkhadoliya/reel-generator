import { Sequence, useVideoConfig } from "remotion";
import { EventLoopDiagram } from "../diagrams/EventLoopDiagram";
import { HTTPSDiagram } from "../diagrams/HTTPSDiagram";
import { FaceIDDiagram } from "../diagrams/FaceIDDiagram";
import { JWTDiagram } from "../diagrams/JWTDiagram";
import { SessionDiagram } from "../diagrams/SessionDiagram";
import type { DiagramComponent } from "../diagrams/shared/types";
import { TOTPDiagram } from "../diagrams/TOTPDiagram";
import { VPNDiagram } from "../diagrams/VPNDiagram";
import { WhatsAppDiagram } from "../diagrams/WhatsAppDiagram";
import type { Beat } from "../pipeline/types";
import { computeBeatFrameRanges } from "./frameRanges";

export const DIAGRAM_REGISTRY: Record<string, DiagramComponent> = {
  session: SessionDiagram,
  jwt: JWTDiagram,
  faceid: FaceIDDiagram,
  vpn: VPNDiagram,
  totp: TOTPDiagram,
  eventloop: EventLoopDiagram,
  https: HTTPSDiagram,
  whatsapp: WhatsAppDiagram,
};

function BeatDiagram({ beat, previous }: { beat: Beat; previous?: Beat }) {
  if (beat.visual.type !== "diagram") return null;

  const [diagramId, stateKey] = beat.visual.diagramState.split(":");
  const Diagram = DIAGRAM_REGISTRY[diagramId];
  if (!Diagram || !stateKey) return null;

  // What the previous beat left on the board, so this beat only animates what's new.
  const [prevDiagramId, prevStateKey] =
    previous?.visual.type === "diagram" ? previous.visual.diagramState.split(":") : [];

  return (
    <Diagram
      state={stateKey}
      prevState={prevDiagramId === diagramId ? prevStateKey : undefined}
      highlightNodes={beat.visual.highlightNodes}
    />
  );
}

export function DiagramStage({ beats }: { beats: Beat[] }) {
  const { fps } = useVideoConfig();
  const ranges = computeBeatFrameRanges(beats, fps);

  return (
    <>
      {ranges.map(({ beat, startFrame, endFrame }, index) => (
        <Sequence
          key={beat.id}
          from={startFrame}
          durationInFrames={endFrame - startFrame}
          name={beat.id}
        >
          <BeatDiagram beat={beat} previous={ranges[index - 1]?.beat} />
        </Sequence>
      ))}
    </>
  );
}
