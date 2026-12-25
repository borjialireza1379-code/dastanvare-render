import { Composition } from "remotion";
import { V78TEST, V78TEST_FPS, V78TEST_FRAMES } from "./v78/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V78TEST-Silent" component={V78TEST} durationInFrames={V78TEST_FRAMES} fps={V78TEST_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
