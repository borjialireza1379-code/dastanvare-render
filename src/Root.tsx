import { Composition } from "remotion";
import { V70, V70_FPS, V70_FRAMES } from "./v70/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V70-Silent" component={V70} durationInFrames={V70_FRAMES} fps={V70_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
