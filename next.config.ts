import type { NextConfig } from "next";

const base = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const config: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  outputFileTracingIncludes: { "/api/card/**": ["./assets/fonts/**"] },
  async headers() {
    return [
      { source: "/((?!embed).*)", headers: [...base, { key: "X-Frame-Options", value: "DENY" }] },
      { source: "/embed/:path*", headers: [...base, { key: "Content-Security-Policy", value: "frame-ancestors *" }] },
    ];
  },
};

export default config;
