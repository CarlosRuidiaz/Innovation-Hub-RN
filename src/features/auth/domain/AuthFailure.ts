// Lo que el repositorio de sesion lanza cuando el servidor rechaza al usuario.
// El mensaje ya es el de `error_message.dart`.
//
// `field` dice que dato del registro rechazo, si se sabe, para señalarlo.
export type AuthField = "email" | "password";

export class AuthFailure extends Error {
  constructor(
    message: string,
    readonly field: AuthField | null = null,
  ) {
    super(message);
    this.name = "AuthFailure";
  }
}
