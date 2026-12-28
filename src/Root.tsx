import { Composition } from "remotion";
import { V91, V91_FPS, V91_FRAMES } from "./v91/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V91-Silent" component={V91} durationInFrames={V91_FRAMES} fps={V91_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
