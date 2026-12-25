import { Composition } from "remotion";
import { V81, V81_FPS, V81_FRAMES } from "./v81/Video";

const base = { component: V81, durationInFrames: V81_FRAMES, fps: V81_FPS, width: 1920, height: 1080 };
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="V81-Labels" {...base} defaultProps={{ labels: true }} />
    <Composition id="V81-Clean" {...base} defaultProps={{ labels: false }} />
  </>
);