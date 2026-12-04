import { Composition } from "remotion";
import { V67, V67_FPS, V67_FRAMES } from "./v67/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V67-Silent" component={V67} durationInFrames={V67_FRAMES} fps={V67_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
