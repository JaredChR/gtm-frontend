import type { Catalog } from "./types";

/** Errores de la API que el usuario puede resolver y que merecen texto propio. */
export const apiErrors: Catalog = {
  es: {
    apiErrorSessionExpired: "Tu sesión ha caducado. Vuelve a iniciar sesión.",
    apiErrorCsrf: "No se pudo verificar la solicitud. Recarga la página y vuelve a intentarlo.",
    apiErrorRateLimited: "Has hecho demasiados intentos. Espera un momento y vuelve a intentarlo.",
    apiErrorTaskDailyLimit: "Llegaste al máximo de tareas nuevas por hoy. Mañana podrás crear más.",
    apiErrorLabelLimit: "Llegaste al máximo de materias. Elimina alguna que ya no uses para crear otra.",
    apiErrorAttachmentLimit: "Esta tarea ya tiene el máximo de archivos. Elimina alguno para subir otro.",
    apiErrorCaptcha: "No pudimos comprobar que eres una persona. Recarga la verificación y vuelve a intentarlo.",
    apiErrorReminderClosedTask: "Esta tarea ya está cerrada; reábrela para añadir recordatorios.",
    apiErrorPasswordSameAsCurrent: "La contraseña nueva debe ser distinta de la actual.",
    apiErrorNotFound: "Ya no existe o no pertenece a tu cuenta. Recarga la página.",
    apiErrorForbidden: "No tienes permiso para hacer esto.",
    apiErrorConflict: "Alguien cambió estos datos a la vez. Recarga la página y vuelve a intentarlo.",
  },
  en: {
    apiErrorSessionExpired: "Your session has expired. Sign in again.",
    apiErrorCsrf: "We could not verify the request. Reload the page and try again.",
    apiErrorRateLimited: "Too many attempts. Wait a moment and try again.",
    apiErrorTaskDailyLimit: "You reached the maximum of new tasks for today. You can create more tomorrow.",
    apiErrorLabelLimit: "You reached the maximum number of subjects. Delete one you no longer use to create another.",
    apiErrorAttachmentLimit: "This task already has the maximum number of files. Delete one to upload another.",
    apiErrorCaptcha: "We could not verify that you are a person. Reload the check and try again.",
    apiErrorReminderClosedTask: "This task is closed; reopen it to add reminders.",
    apiErrorPasswordSameAsCurrent: "The new password must be different from the current one.",
    apiErrorNotFound: "It no longer exists or does not belong to your account. Reload the page.",
    apiErrorForbidden: "You do not have permission to do this.",
    apiErrorConflict: "These details were changed at the same time. Reload the page and try again.",
  },
};
