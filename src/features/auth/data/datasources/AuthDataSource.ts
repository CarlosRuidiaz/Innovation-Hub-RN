import { Row } from "@/src/core/roble/guard";

// La cuenta quedo creada, pero no se pudo entrar con ella. `reason` es el fallo
// de la entrada.
export class SignedUpWithoutSession extends Error {
  constructor(readonly reason: unknown) {
    super("La cuenta se creo, pero no se pudo entrar");
    this.name = "SignedUpWithoutSession";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

// Lo que la funcionalidad necesita que alguien sepa hablar sobre cuentas
// (`IAuthenticationSource` de Flutter). Devuelve el usuario tal como llega;
// convertirlo es del repositorio.
export interface AuthDataSource {
  // De quien es la sesion cargada en el dispositivo, sin ir al servidor.
  readonly currentUserId: string | null;
  restoreSession(): Promise<boolean>;
  currentUser(): Promise<Row>;
  login(email: string, password: string): Promise<Row>;
  // Registra y deja la sesion abierta. Si la cuenta se crea y la entrada falla,
  // lanza `SignedUpWithoutSession`.
  register(params: { email: string; password: string; name: string; extra: Row }): Promise<Row>;
  logout(): Promise<void>;
  forgotPassword(email: string): Promise<void>;
  onSessionExpired(listener: () => void): () => void;
}
