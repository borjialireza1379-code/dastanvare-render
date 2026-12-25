import { Composition } from "remotion";
import { V78, V78_FPS, V78_FRAMES } from "./v78/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V78-Silent" component={V78} durationInFrames={V78_FRAMES} fps={V78_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
