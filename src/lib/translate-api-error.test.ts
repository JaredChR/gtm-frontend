import { describe, expect, it } from "vitest";
import { ApiClientError } from "./api-client";
import { apiErrorKey, apiErrorMessage, translateApiError } from "./translate-api-error";

const t = (key: string) => `[${key}]`;

describe("translateApiError", () => {
  it("traduce los mensajes conocidos del backend", () => {
    expect(translateApiError("Credenciales inválidas.", t)).toBe("[authErrorInvalidCredentials]");
  });

  it("sin texto de reserva conserva el mensaje original (compatibilidad)", () => {
    expect(translateApiError("Algo raro", t)).toBe("Algo raro");
  });

  it("con texto de reserva no muestra mensajes internos sin traducir", () => {
    expect(translateApiError("Error interno del servidor", t, "taskSaveError")).toBe("[taskSaveError]");
    expect(translateApiError("Failed to fetch", t, "taskSaveError")).toBe("[taskSaveError]");
  });
});

describe("apiErrorMessage", () => {
  it("traduce errores conocidos y usa la reserva para el resto, incluidos valores que no son Error", () => {
    expect(apiErrorMessage(new Error("Datos incorrectos."), t, "x")).toBe("[authErrorInvalidCredentials]");
    expect(apiErrorMessage(new TypeError("Failed to fetch"), t, "taskLoadError")).toBe("[taskLoadError]");
    expect(apiErrorMessage("boom", t, "taskLoadError")).toBe("[taskLoadError]");
  });
});

describe("apiErrorMessage según el estado HTTP", () => {
  it("explica límites, conflictos, permisos y recursos desaparecidos aunque el mensaje no se reconozca", () => {
    expect(apiErrorMessage(new ApiClientError("Demasiadas solicitudes. Intenta nuevamente más tarde.", 429), t, "x")).toBe(
      "[apiErrorRateLimited]",
    );
    expect(apiErrorMessage(new ApiClientError("Conflict", 409), t, "x")).toBe("[apiErrorConflict]");
    expect(apiErrorMessage(new ApiClientError("Forbidden", 403), t, "x")).toBe("[apiErrorForbidden]");
    expect(apiErrorMessage(new ApiClientError("Payload Too Large", 413), t, "x")).toBe("[attachmentTooLarge]");
    expect(apiErrorMessage(new ApiClientError("No encontrada o no pertenece al usuario", 404), t, "x")).toBe(
      "[apiErrorNotFound]",
    );
    expect(apiErrorMessage(new ApiClientError("Error interno", 500), t, "taskSaveError")).toBe("[taskSaveError]");
  });

  it("traduce mensajes concretos que el usuario puede resolver", () => {
    expect(apiErrorMessage(new ApiClientError("No se pudo verificar el captcha.", 400), t, "x")).toBe("[apiErrorCaptcha]");
    expect(
      apiErrorMessage(new ApiClientError("No se pueden crear recordatorios para tareas cerradas.", 400), t, "x"),
    ).toBe("[apiErrorReminderClosedTask]");
  });
});
describe("códigos de error estables de la API v2", () => {
  const withCode = (codigo: string, status: number, message = "texto que puede cambiar") =>
    new ApiClientError(message, status, { success: false, message, codigo });

  it("prefieren el código al texto del mensaje", () => {
    expect(apiErrorKey(withCode("SESSION_INVALID", 401))).toBe("apiErrorSessionExpired");
    expect(apiErrorKey(withCode("CSRF_INVALID", 403))).toBe("apiErrorCsrf");
    expect(apiErrorKey(withCode("constructor", 500))).toBeNull();
    expect(apiErrorMessage(withCode("AUTH_INVALID_CREDENTIALS", 401), t, "x")).toBe("[authErrorInvalidCredentials]");
    expect(apiErrorMessage(withCode("LABEL_DUPLICATE", 409), t, "x")).toBe("[labelsViewNameDuplicate]");
    expect(apiErrorMessage(withCode("CONCURRENT_MODIFICATION", 409), t, "x")).toBe("[apiErrorConflict]");
    expect(apiErrorMessage(withCode("FILE_TOO_LARGE", 413), t, "x")).toBe("[attachmentTooLarge]");
    expect(apiErrorMessage(withCode("TASK_DAILY_LIMIT_REACHED", 400), t, "x")).toBe("[apiErrorTaskDailyLimit]");
    expect(apiErrorMessage(withCode("LABEL_LIMIT_REACHED", 400), t, "x")).toBe("[apiErrorLabelLimit]");
    expect(apiErrorMessage(withCode("ATTACHMENT_LIMIT_REACHED", 400), t, "x")).toBe("[apiErrorAttachmentLimit]");
  });

  it("sin traducción propia recurren al estado y después al texto de reserva", () => {
    expect(apiErrorMessage(withCode("INTERNAL_ERROR", 500, "Error interno del servidor"), t, "taskSaveError")).toBe(
      "[taskSaveError]",
    );
    expect(apiErrorKey(withCode("RESOURCE_NOT_FOUND", 404))).toBe("apiErrorNotFound");
    expect(apiErrorKey(new TypeError("Failed to fetch"))).toBeNull();
  });
});
