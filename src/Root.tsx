import { Composition } from "remotion";
import { V69HOOK, V69HOOK_FPS, V69HOOK_FRAMES } from "./v69/Hook";

export const RemotionRoot: React.FC = () => (
  <Composition id="V69HOOK-Silent" component={V69HOOK} durationInFrames={V69HOOK_FRAMES} fps={V69HOOK_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
