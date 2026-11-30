import { RobleApiHttpException } from "roble-client";

import { DummyData } from "@/src/core/data/dummyData";
import { Row } from "@/src/core/roble/guard";
import { missingPasswordRules } from "../../domain/passwordPolicy";
import { AuthDataSource } from "./AuthDataSource";

// El servidor exige la regla aunque la pantalla ya la haya comprobado.
export function robleAcceptsPassword(password: string) {
  return missingPasswordRules(password).length === 0;
}

// Cuentas en memoria. Imita lo que de Roble se nota desde la app, con los
// mismos errores HTTP que el servidor: correo o contraseña malos (401), una
// contraseña que no cumple su regla (400) y un correo que ya tiene cuenta
// (409). Asi el repositorio los traduce igual que con Roble.
//
// La sesion no sobrevive a cerrar la app: `restoreSession` solo encuentra algo
// dentro de la misma corrida.
export class AuthInMemoryDataSource implements AuthDataSource {
  constructor(private readonly data: DummyData) {}

  get currentUserId() {
    return this.data.session == null ? null : String(this.data.session.userId);
  }

  async restoreSession() {
    await this.data.delay(0.5);
    return this.data.session != null;
  }

  async currentUser() {
    if (!this.data.session) throw new RobleApiHttpException(401, "No hay sesión");
    return this.data.session;
  }

  async login(email: string, password: string) {
    await this.data.delay();
    const user = this.find(email);
    if (!user || this.data.passwords[user.email] !== password) {
      throw new RobleApiHttpException(401, "Credenciales inválidas");
    }
    this.data.session = user;
    return user;
  }

  async register(params: { email: string; password: string; name: string; extra: Row }) {
    await this.data.delay();
    const email = params.email.trim().toLowerCase();
    if (!robleAcceptsPassword(params.password)) {
      throw new RobleApiHttpException(400, "La contraseña no cumple la política");
    }
    // Roble no deja poner el rol de la cuenta por el `extra`.
    if ("role" in params.extra) {
      throw new RobleApiHttpException(400, "El campo extra 'role' no está permitido.");
    }
    if (this.find(email)) throw new RobleApiHttpException(409, "El correo ya está registrado");
    const user: Row = { userId: this.data.nextId("u"), email, name: params.name, role: "user", extra: params.extra };
    this.data.users.push(user);
    this.data.passwords[email] = params.password;
    // Como `register` con `autoLogin`: la sesion queda abierta.
    this.data.session = user;
    return user;
  }

  // En memoria no hay correo que mandar: basta con que la cuenta exista.
  async forgotPassword(email: string) {
    await this.data.delay();
    if (!this.find(email.trim().toLowerCase())) throw new RobleApiHttpException(404, "No hay una cuenta con ese correo");
  }

  async logout() {
    await this.data.delay(0.5);
    this.data.session = null;
  }

  // Una sesion en memoria no caduca sola: nunca avisa.
  onSessionExpired() {
    return () => {};
  }

  private find(email: string) {
    const wanted = email.trim().toLowerCase();
    return this.data.users.find((u) => String(u.email).toLowerCase() === wanted);
  }
}
