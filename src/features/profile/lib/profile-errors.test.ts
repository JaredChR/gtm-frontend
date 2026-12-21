import { ApiClientError } from "@/lib/api-client";
import { isWrongPasswordError, passwordFieldError, profileErrorText } from "./profile-errors";

const t = (key: string) => `[${key}]`;
const withCode = (codigo: string, status: number, message = "texto variable") =>
  new ApiClientError(message, status, { success: false, message, codigo });

describe("profile-errors", () => {
  it("asigna el error de contraseña al campo por su código estable", () => {
    expect(passwordFieldError(withCode("PASSWORD_CURRENT_INCORRECT", 400))).toEqual({
      field: "currentPassword",
      key: "profileViewCurrentPasswordWrong",
    });
    expect(passwordFieldError(withCode("PASSWORD_SAME_AS_CURRENT", 400))?.field).toBe("newPassword");
    expect(passwordFieldError(withCode("VALIDATION_ERROR", 400, "La contraseña actual es incorrecta."))).toBeNull();
  });

  it("sigue reconociendo el mensaje cuando la API no envía código", () => {
    expect(passwordFieldError(new ApiClientError("La contraseña actual es incorrecta.", 400))?.field).toBe(
      "currentPassword",
    );
  });

  it("no confunde una sesión caducada con una contraseña incorrecta al eliminar la cuenta", () => {
    expect(isWrongPasswordError(withCode("ACCOUNT_DELETE_WRONG_PASSWORD", 401, "Datos incorrectos."))).toBe(true);
    expect(isWrongPasswordError(withCode("SESSION_INVALID", 401))).toBe(false);
    expect(isWrongPasswordError(new ApiClientError("Datos incorrectos.", 401))).toBe(true);
  });

  it("no muestra mensajes internos", () => {
    expect(profileErrorText(withCode("INTERNAL_ERROR", 500, "Error interno del servidor"), t, "genérico")).toBe(
      "genérico",
    );
    expect(profileErrorText(new TypeError("Failed to fetch"), t, "genérico")).toBe("genérico");
  });
});
