import { Composition } from "remotion";
import { V65, V65_FPS, V65_FRAMES } from "./v65/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V65-Silent" component={V65} durationInFrames={V65_FRAMES} fps={V65_FPS} width={1920} height={1080} defaultProps={{ silent: true }} />
);
