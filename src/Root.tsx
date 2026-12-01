import { Composition } from "remotion";
import { V66, V66_FPS, V66_FRAMES } from "./v66/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V66-Silent" component={V66} durationInFrames={V66_FRAMES} fps={V66_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
