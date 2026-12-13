import { cp, mkdir, rm } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(process.cwd());
const output = resolve(root, "dist");
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const path of ["index.html", "styles.css", "service-worker.js", "src", "public"]) {
  await cp(resolve(root, path), resolve(output, path), { recursive: true });
}
process.stdout.write("Static build created in dist/\n");
