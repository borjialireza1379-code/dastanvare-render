import { Composition } from "remotion";
import { V85, V85_FPS, V85_FRAMES } from "./v85/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V85-Silent" component={V85} durationInFrames={V85_FRAMES} fps={V85_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
