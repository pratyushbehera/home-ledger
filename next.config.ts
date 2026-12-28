import type { NextConfig } from "next";
const config: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "no-referrer" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Content-Security-Policy",
            value:
              "frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'self'",
          },
        ],
      },
    ];
  },
  outputFileTracingIncludes: {
    "/items/*/documents": [
      "./scripts/check-pdf.mjs",
      "./node_modules/@neslinesli93/qpdf-wasm/package.json",
      "./node_modules/@neslinesli93/qpdf-wasm/dist/qpdf.*",
    ],
  },
};
export default config;
