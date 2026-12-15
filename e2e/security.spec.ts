import { expect, test } from "@playwright/test";
import { loginThroughUi, registerTestUser } from "./support/users";

test.describe("GTM-QA-007 - regresión de seguridad web", () => {
  test("cabeceras de seguridad, noindex privado y cookies de sesión no legibles", async ({
    page,
  }) => {
    const home = await page.goto("/");
    expect(home).not.toBeNull();
    const publicHeaders = home!.headers();
    const publicCsp = publicHeaders["content-security-policy"];
    expect(publicCsp).toContain("default-src 'self'");
    expect(publicCsp).toContain("object-src 'none'");
    expect(publicCsp).toContain("frame-ancestors 'none'");
    expect(publicHeaders["x-content-type-options"]).toBe("nosniff");
    expect(publicHeaders["x-frame-options"]).toBe("DENY");
    expect(publicHeaders["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(publicHeaders["permissions-policy"]).toContain("camera=()");
    expect(publicHeaders["x-powered-by"]).toBeUndefined();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /index, follow/i,
    );

    const user = await registerTestUser("security");
    await loginThroughUi(page, user);
    expect(await page.evaluate(() => document.cookie)).not.toContain("gtm_session");
    expect(await page.evaluate(() => document.cookie)).not.toContain("gtm_refresh");
    expect(await page.evaluate(() => document.cookie)).toContain("XSRF-TOKEN");

    const dashboard = await page.goto("/dashboard");
    expect(dashboard).not.toBeNull();
    const dashboardHeaders = dashboard!.headers();
    expect(dashboardHeaders["content-security-policy"]).toContain("default-src 'self'");
    expect(dashboardHeaders["x-content-type-options"]).toBe("nosniff");
    expect(dashboardHeaders["x-powered-by"]).toBeUndefined();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/i);

    const storage = await page.evaluate(() => ({
      local: Object.keys(localStorage),
      session: Object.keys(sessionStorage),
    }));
    expect(storage.local).not.toContain("gtm_access_token");
    expect(storage.local).not.toContain("gtm_refresh_token");
    expect(storage.session).not.toContain("gtm_access_token");
    expect(storage.session).not.toContain("gtm_refresh_token");
  });
});
