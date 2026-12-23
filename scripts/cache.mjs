import { readdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { loadEnv } from "vite";
const site = (loadEnv("production", process.cwd()).VITE_SITE_URL || "").replace(
  /\/$/,
  "",
);
if (site && new URL(site).origin !== site)
  throw Error("VITE_SITE_URL must be a site origin");
const html = (await readFile("dist/index.html", "utf8")).replaceAll(
  'content="/og-image.png"',
  'content="' + site + '/og-image.png"',
);
await writeFile("dist/index.html", html);
const files = [
  "/",
  ...(await readdir("dist/assets")).map((name) => "/assets/" + name),
  ...Array.from({ length: 18 }, (_, i) => "/line-" + i + ".webp"),
  "/manifest.webmanifest",
  "/icon-192.png",
  "/icon-512.png",
  "/og-image.png",
];
const hash = createHash("sha256").update(html);
for (const f of files.slice(1)) hash.update(await readFile("dist" + f));
const worker = await readFile("scripts/sw.js", "utf8");
await writeFile(
  "dist/sw.js",
  'const version="rush-' +
    hash.update(worker).digest("hex").slice(0, 16) +
    '",files=' +
    JSON.stringify(files) +
    ";\n" +
    worker,
);
