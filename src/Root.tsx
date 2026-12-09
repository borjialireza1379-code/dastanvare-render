import { Composition } from "remotion";
import { V71, V71_FPS, V71_FRAMES } from "./v71/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V71-Silent" component={V71} durationInFrames={V71_FRAMES} fps={V71_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
