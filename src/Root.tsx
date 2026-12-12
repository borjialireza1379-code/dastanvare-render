import { Composition } from "remotion";
import { V74COVER, V74COVER_FPS, V74COVER_FRAMES } from "./v74/Cover";

export const RemotionRoot: React.FC = () => (
  <Composition id="V74COVER-Silent" component={V74COVER} durationInFrames={V74COVER_FRAMES} fps={V74COVER_FPS} width={1920} height={1080} defaultProps={{ silent: true }} />
);
