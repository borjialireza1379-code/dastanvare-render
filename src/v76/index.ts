// v76 has its own entry so it never touches the shared src/Root.tsx: npx remotion still src/v76/index.ts V76-PrevA out.png
import { registerRoot } from "remotion";
import { V76Root } from "./Root";

registerRoot(V76Root);
