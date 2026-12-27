// local check only: npx remotion still src/v88/index.tsx V88-Silent out.jpg --frame=420
import { Composition, registerRoot } from "remotion";
import { V88, V88_FPS, V88_FRAMES } from "./Video";

registerRoot(() => <Composition id="V88-Silent" component={V88} durationInFrames={V88_FRAMES} fps={V88_FPS} width={1080} height={1920} defaultProps={{ silent: true, samples: 16 }} />);
