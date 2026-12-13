import { readdir, readFile, writeFile, stat } from "node:fs/promises";
import { resolve, relative, dirname, join } from "node:path";
import { gunzipSync } from "node:zlib";

const root = resolve(process.cwd());
let restored = 0;

async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === ".git" || entry.name === "node_modules" || entry.name === "dist") continue;
      await walk(path);
      continue;
    }
    if (!entry.isFile() || !entry.name.endsWith(".gz")) continue;
    const target = path.slice(0, -3);
    try {
      await stat(target);
      continue;
    } catch {}
    await writeFile(target, gunzipSync(await readFile(path)));
    restored += 1;
    process.stdout.write(`Restored ${relative(root, target)}\n`);
  }
}

await walk(root);
process.stdout.write(restored ? `Restored ${restored} source file(s).\n` : "Source files are already restored.\n");
