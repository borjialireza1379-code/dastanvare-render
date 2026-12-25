import { Composition } from "remotion";
import { V79B, V79B_FPS, V79B_FRAMES } from "./v79/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V79B-Silent" component={V79B} durationInFrames={V79B_FRAMES} fps={V79B_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
