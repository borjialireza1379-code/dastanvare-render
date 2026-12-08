import { Composition } from "remotion";
import { V70HOOK, V70HOOK_FPS, V70HOOK_FRAMES } from "./v70/Hook";

export const RemotionRoot: React.FC = () => (
  <Composition id="V70HOOK-Silent" component={V70HOOK} durationInFrames={V70HOOK_FRAMES} fps={V70HOOK_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
