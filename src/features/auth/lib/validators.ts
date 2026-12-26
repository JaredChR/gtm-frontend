import { z } from "zod";
import type { LoginRequest } from "@/types/auth";

/** BCrypt admite 72 bytes; en UTF-8, las tildes y los emojis ocupan más de uno. */
export function passwordFits(value: string): boolean {
  return new TextEncoder().encode(value).length <= 72;
}

export interface ValidationMessages {
  emailInvalid: string;
  passwordMin: string;
  passwordMax: string;
  usernameMin: string;
  usernameMax: string;
  passwordsMismatch: string;
  mustAcceptTos: string;
}

export const createLoginSchema = (messages: Pick<ValidationMessages, "emailInvalid" | "passwordMin">) =>
  z.object({
    email: z.string().email(messages.emailInvalid),
    password: z.string().min(8, messages.passwordMin),
  });

export const createRegisterSchema = (messages: ValidationMessages) =>
  z
    .object({
      displayName: z
        .string()
        .min(2, messages.usernameMin)
        .max(80, messages.usernameMax),
      email: z.string().email(messages.emailInvalid),
      password: z.string().min(8, messages.passwordMin).refine(passwordFits, messages.passwordMax),
      confirmPassword: z.string().min(8, messages.passwordMin),
      acceptTos: z.boolean().refine((val) => val === true, {
        message: messages.mustAcceptTos,
      }),
    })
    .refine((values) => values.password === values.confirmPassword, {
      message: messages.passwordsMismatch,
      path: ["confirmPassword"],
    });

// Default schemas for backward compatibility
export const loginSchema = createLoginSchema({
  emailInvalid: "Correo inválido",
  passwordMin: "Mínimo 8 caracteres",
});

export const registerSchema = createRegisterSchema({
  emailInvalid: "Correo inválido",
  passwordMin: "Mínimo 8 caracteres",
  passwordMax: "Máximo 72 bytes",
  usernameMin: "Mínimo 2 caracteres",
  usernameMax: "Máximo 80 caracteres",
  passwordsMismatch: "Las contraseñas no coinciden",
  mustAcceptTos: "Debes aceptar los términos de servicio",
});

export type LoginFormValues = LoginRequest;
export type RegisterFormValues = {
  displayName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTos: boolean;
};
