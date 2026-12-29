import { Composition } from "remotion";
import { V95, V95_FPS, V95_FRAMES } from "./v95/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V95-Silent" component={V95} durationInFrames={V95_FRAMES} fps={V95_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
