import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

process.env.NEXT_PUBLIC_API_BASE_URL ??= "http://localhost:2828/api/v2";
process.env.NEXT_PUBLIC_APP_ENV ??= "development";
process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ??= "test-google-client-id";
process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID ??= "test-github-client-id";
process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ??= "1x00000000000000000000AA";

// jsdom no implementa la API modal de <dialog>; se emula lo mínimo.
if (typeof HTMLDialogElement !== "undefined" && !HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  // Node comparte los canales entre hilos. Cada prueba representa un navegador
  // independiente, aunque sus pestañas sí deben poder intercambiar mensajes.
  const scope = crypto.randomUUID();
  vi.stubGlobal("BroadcastChannel", class extends BroadcastChannel {
    constructor(name: string) {
      super(`${scope}:${name}`);
    }
  });
  localStorage.clear();
  sessionStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
  cleanup();
  vi.unstubAllGlobals();
});
