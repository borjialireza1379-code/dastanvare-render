import { Composition } from "remotion";
import { V79, V79_FPS, V79_FRAMES } from "./v79/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V79-Silent" component={V79} durationInFrames={V79_FRAMES} fps={V79_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
