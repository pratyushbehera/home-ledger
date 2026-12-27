import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
const trace = ".next/server/app/items/[id]/documents/route.js.nft.json";
const files = new Set(
  JSON.parse(readFileSync(trace, "utf8")).files.map((f) =>
    resolve(dirname(trace), f),
  ),
);
for (const path of [
  "scripts/check-pdf.mjs",
  "node_modules/@neslinesli93/qpdf-wasm/package.json",
  "node_modules/@neslinesli93/qpdf-wasm/dist/qpdf.js",
  "node_modules/@neslinesli93/qpdf-wasm/dist/qpdf.wasm",
]) {
  if (!files.has(resolve(path)))
    throw Error("Missing PDF validator dependency in route trace: " + path);
}
console.log("Document route includes the portable qpdf worker and runtime.");
