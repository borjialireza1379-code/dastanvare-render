import { Composition } from "remotion";
import { V73, V73_FPS, V73_FRAMES } from "./v73/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V73-Silent" component={V73} durationInFrames={V73_FRAMES} fps={V73_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
