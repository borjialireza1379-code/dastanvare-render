import { Composition } from "remotion";
import { V61M, V61M_FPS, V61M_FRAMES } from "./v61/MapVideo";

export const RemotionRoot: React.FC = () => (
  <Composition id="V61M-Silent" component={V61M} durationInFrames={V61M_FRAMES} fps={V61M_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
