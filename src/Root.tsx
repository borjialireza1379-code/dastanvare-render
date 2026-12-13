import { Composition } from "remotion";
import { V75SHEET, V75SHEET_FPS, V75SHEET_FRAMES } from "./v75/Sheet";

export const RemotionRoot: React.FC = () => (
  <Composition id="V75SHEET-Silent" component={V75SHEET} durationInFrames={V75SHEET_FRAMES} fps={V75SHEET_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
