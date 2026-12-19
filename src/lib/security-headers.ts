export interface HeaderEntry {
  key: string;
  value: string;
}

export function buildSecurityHeaders(
  apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:2828/api/v2",
  isDev = process.env.NODE_ENV !== "production",
): HeaderEntry[] {
  let apiOrigin = "";
  try {
    apiOrigin = new URL(apiBaseUrl).origin;
  } catch {
    apiOrigin = "";
  }

  const connectSources = [
    "'self'",
    apiOrigin,
    "https://challenges.cloudflare.com",
    ...(isDev ? ["ws:", "wss:", "http://localhost:*"] : []),
  ]
    .filter(Boolean)
    .join(" ");

  const scriptSources = [
    "'self'",
    "'unsafe-inline'",
    "https://challenges.cloudflare.com",
    ...(isDev ? ["'unsafe-eval'"] : []),
  ].join(" ");

  const csp = [
    "default-src 'self'",
    `script-src ${scriptSources}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    `connect-src ${connectSources}`,
    "frame-src https://challenges.cloudflare.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");

  return [
    { key: "Content-Security-Policy", value: csp },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    ...(isDev
      ? []
      : [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]),
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=()",
    },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    { key: "X-DNS-Prefetch-Control", value: "off" },
  ];
}
