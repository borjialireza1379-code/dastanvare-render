import { Composition } from "remotion";
import { V74, V74_FPS, V74_FRAMES } from "./v74/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V74-Silent" component={V74} durationInFrames={V74_FRAMES} fps={V74_FPS} width={1920} height={1080} defaultProps={{ silent: true }} />
);
