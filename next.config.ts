import type { NextConfig } from "next";
import { buildSecurityHeaders } from "./src/lib/security-headers";

const nextConfig: NextConfig = {
  output: "standalone",
  reactCompiler: true,
  poweredByHeader: false,
  // AGENTS.md está curado por el proyecto; evita que `next dev`/`next build`
  // le añadan bloques generados automáticamente.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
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
