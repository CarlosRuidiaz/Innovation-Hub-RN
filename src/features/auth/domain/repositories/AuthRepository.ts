import { AppUser, SignUpData } from "../entities/AppUser";

// El contrato de sesion (`IAuthRepository` de Flutter). La UI depende de esto,
// nunca de Roble.
//
// No estan `validate` ni `validateToken`: el registro activa la cuenta sin
// codigo. `requestPasswordReset` llega con KORA («Recuperar contraseña»).
export interface AuthRepository {
  // El usuario de la sesion guardada, o `null` si no hay ninguna.
  restoreSession(): Promise<AppUser | null>;

  // Avisa cuando la sesion se cae sola, no cuando se cierra a proposito.
  // Devuelve la funcion para dejar de escuchar.
  onSessionExpired(listener: () => void): () => void;

  login(email: string, password: string): Promise<AppUser>;

  // Crea la cuenta con el perfil en `extra` y deja la sesion abierta.
  signUp(data: SignUpData): Promise<AppUser>;

  logout(): Promise<void>;

  // Pide a Roble que mande al correo el enlace para restablecer la contraseña.
  requestPasswordReset(email: string): Promise<void>;
}
