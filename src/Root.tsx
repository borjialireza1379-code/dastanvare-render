import { Composition } from "remotion";
import { V74REEL, V74REEL_FPS, V74REEL_FRAMES } from "./v74/Reel";

export const RemotionRoot: React.FC = () => (
  <Composition id="V74REEL-Silent" component={V74REEL} durationInFrames={V74REEL_FRAMES} fps={V74REEL_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
