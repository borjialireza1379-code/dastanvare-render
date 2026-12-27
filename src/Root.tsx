import { Composition } from "remotion";
import { V82, V82_FPS, V82_FRAMES } from "./v82/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V82-Silent" component={V82} durationInFrames={V82_FRAMES} fps={V82_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
