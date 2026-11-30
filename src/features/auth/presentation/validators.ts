import { INSTITUTIONAL_DOMAIN, isInstitutionalEmail } from "../domain/entities/AppUser";
import { missingPasswordRules } from "../domain/passwordPolicy";

// Los `validator` de los campos de login y registro en Flutter, con sus textos.

export function emailError(value: string): string | null {
  if (!value.trim()) return "Escribe tu correo";
  if (!isInstitutionalEmail(value)) return `Usa tu correo ${INSTITUTIONAL_DOMAIN}`;
  // Algo antes del arroba, y un solo arroba sin espacios.
  if (!/^[^\s@]+@[^\s@]+$/.test(value.trim())) return "El correo no es válido. Revísalo";
  return null;
}

// Al crear la cuenta: dice exactamente lo que falta.
export function newPasswordError(value: string): string | null {
  if (!value) return "Escribe una contraseña";
  const missing = missingPasswordRules(value);
  return missing.length > 0 ? `Le falta: ${missing.join(", ")}` : null;
}

export function confirmationError(password: string, confirmation: string): string | null {
  if (!confirmation) return "Confirma tu contraseña";
  return confirmation !== password ? "Las contraseñas no coinciden" : null;
}

// Al entrar no se exige la regla: es para cuentas que ya existen.
export function passwordError(value: string): string | null {
  return value.length < 7 ? "Debe tener al menos 7 caracteres" : null;
}

// El ejemplo del campo de correo al entrar, como en Figma («Iniciar sesión»).
// Crear cuenta y Recuperar contraseña dicen «Escribe tu correo».
export const EMAIL_HINT = `nombre${INSTITUTIONAL_DOMAIN}`;
export const EMAIL_PROMPT = "Escribe tu correo";
