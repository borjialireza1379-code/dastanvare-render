import { Composition } from "remotion";
import { V96, V96_FPS, V96_FRAMES } from "./v96/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V96-Silent" component={V96} durationInFrames={V96_FRAMES} fps={V96_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
