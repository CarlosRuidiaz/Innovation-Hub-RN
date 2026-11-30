// Lo que el repositorio de sesion lanza cuando el servidor rechaza al usuario.
// El mensaje ya es el de `error_message.dart`.
//
// `field` dice que dato del registro rechazo, si se sabe, para señalarlo.
// `session`: la cuenta quedo creada y lo que fallo fue entrar.
export type AuthField = "email" | "password" | "session";

export class AuthFailure extends Error {
  constructor(
    message: string,
    readonly field: AuthField | null = null,
  ) {
    super(message);
    this.name = "AuthFailure";
  }
}
