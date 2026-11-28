import { Composition } from "remotion";
import { V56, V56_FPS, V56_FRAMES } from "./v56/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V56-Silent" component={V56} durationInFrames={V56_FRAMES} fps={V56_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
