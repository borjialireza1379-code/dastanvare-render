import { Composition } from "remotion";
import { V77R, V77R_FPS, V77R_FRAMES } from "./v77/ReliefVideo";

export const RemotionRoot: React.FC = () => (
  <Composition id="V77R-Silent" component={V77R} durationInFrames={V77R_FRAMES} fps={V77R_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
