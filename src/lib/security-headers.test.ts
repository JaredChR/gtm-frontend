import { describe, expect, it } from "vitest";
import { buildSecurityHeaders } from "./security-headers";

describe("buildSecurityHeaders", () => {
  it("genera cabeceras de seguridad y CSP para producción", () => {
    const headers = buildSecurityHeaders("https://api.example.com/api/v2", false);
    const byKey = Object.fromEntries(headers.map((h) => [h.key, h.value]));

    expect(byKey["X-Content-Type-Options"]).toBe("nosniff");
    expect(byKey["X-Frame-Options"]).toBe("DENY");
    expect(byKey["Strict-Transport-Security"]).toBe("max-age=31536000");
    expect(byKey["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(byKey["Content-Security-Policy"]).toContain("default-src 'self'");
    expect(byKey["Content-Security-Policy"]).toContain("https://api.example.com");
    expect(byKey["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
    expect(byKey["Content-Security-Policy"]).not.toContain("'unsafe-eval'");
  });

  it("permite websocket y eval solo en desarrollo", () => {
    const headers = buildSecurityHeaders("http://localhost:2828/api/v2", true);
    const csp = headers.find((h) => h.key === "Content-Security-Policy")?.value ?? "";

    expect(csp).toContain("'unsafe-eval'");
    expect(csp).toContain("ws:");
    expect(csp).not.toContain("upgrade-insecure-requests");
    expect(headers.some((h) => h.key === "Strict-Transport-Security")).toBe(false);
  });
});
