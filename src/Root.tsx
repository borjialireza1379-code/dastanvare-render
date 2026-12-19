import { Composition } from "remotion";
import { V76, V76_FPS, V76_FRAMES } from "./v76/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V76-Silent" component={V76} durationInFrames={V76_FRAMES} fps={V76_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
