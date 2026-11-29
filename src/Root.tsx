import { Composition } from "remotion";
import { V64, V64_FPS, V64_FRAMES } from "./v64/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V64-Silent" component={V64} durationInFrames={V64_FRAMES} fps={V64_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
