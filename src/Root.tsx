import { Composition } from "remotion";
import { V69, V69_FPS, V69_FRAMES } from "./v69/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V69-Silent" component={V69} durationInFrames={V69_FRAMES} fps={V69_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
