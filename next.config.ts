import type { NextConfig } from "next";
import { buildSecurityHeaders } from "./src/lib/security-headers";

const nextConfig: NextConfig = {
  output: "standalone",
  reactCompiler: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: buildSecurityHeaders(
          process.env.NEXT_PUBLIC_API_BASE_URL,
          process.env.NODE_ENV !== "production",
        ),
      },
    ];
  },
};

export default nextConfig;
