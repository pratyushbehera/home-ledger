import type { NextConfig } from "next";
const config: NextConfig = {
  outputFileTracingIncludes: {
    "/items/*/documents": [
      "./scripts/check-pdf.mjs",
      "./node_modules/@neslinesli93/qpdf-wasm/package.json",
      "./node_modules/@neslinesli93/qpdf-wasm/dist/qpdf.*",
    ],
  },
};
export default config;
