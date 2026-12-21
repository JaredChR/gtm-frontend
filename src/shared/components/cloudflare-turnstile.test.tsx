import { vi } from "vitest";
import { renderWithProviders } from "@/test/test-utils";
import { CloudflareTurnstile } from "./cloudflare-turnstile";

describe("CloudflareTurnstile", () => {
  afterEach(() => {
    delete window.turnstile;
  });

  it("adapta el reto al ancho disponible y libera la instancia al salir", () => {
    const render = vi.fn(() => "widget");
    const remove = vi.fn();
    window.turnstile = { render, remove, reset: vi.fn() };
    const { unmount } = renderWithProviders(
      <CloudflareTurnstile siteKey="test" onVerify={vi.fn()} />,
    );
    expect(render).toHaveBeenCalledWith(
      expect.any(HTMLElement),
      expect.objectContaining({ size: "flexible" }),
    );
    unmount();
    expect(remove).toHaveBeenCalledWith("widget");
  });
});
