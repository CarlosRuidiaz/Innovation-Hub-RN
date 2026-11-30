import { RobleApiHttpException } from "roble-client";

import { AccountStore } from "@/src/core/data/AccountStore";
import { ProfilePhotoStore } from "@/src/core/data/ProfilePhotoStore";
import { errorMessage } from "@/src/core/roble/errorMessage";
import { isOfflineError, Row } from "@/src/core/roble/guard";
import { AuthFailure, AuthField } from "../../domain/AuthFailure";
import { AppUser, SignUpData } from "../../domain/entities/AppUser";
import { AuthRepository } from "../../domain/repositories/AuthRepository";
import { AuthDataSource, SignedUpWithoutSession } from "../datasources/AuthDataSource";
import { AccountMapper } from "../mappers/AccountMapper";

// Que dato rechazo el servidor al crear la cuenta: un 409 es el correo
// repetido; un 400 solo se sabe si su mensaje lo nombra.
function rejectedField(e: unknown): AuthField | null {
  if (!(e instanceof RobleApiHttpException)) return null;
  if (e.statusCode === 409) return "email";
  if (e.statusCode !== 400) return null;
  if (/contrase|password/i.test(e.message)) return "password";
  return /correo|e-?mail/i.test(e.message) ? "email" : null;
}

// Solo en desarrollo: el paso, el codigo y el mensaje, nunca los datos enviados.
function logSignUpError(e: unknown) {
  if (!__DEV__) return;
  const reason = e instanceof SignedUpWithoutSession ? e.reason : e;
  const status = reason instanceof RobleApiHttpException ? reason.statusCode : "sin código";
  console.warn(
    `Registro (${e instanceof SignedUpWithoutSession ? "entrada" : "creación"}): ${status}`,
    reason instanceof Error ? reason.message : "",
  );
}

function signUpFailure(e: unknown): AuthFailure {
  logSignUpError(e);
  if (e instanceof SignedUpWithoutSession) {
    return new AuthFailure("Tu cuenta quedó creada, pero no pudimos entrar. Inicia sesión con tu correo y contraseña.", "session");
  }
  if (e instanceof RobleApiHttpException && e.statusCode === 429) {
    return new AuthFailure("Hiciste demasiados intentos de registro. Espera cerca de una hora y vuelve a intentarlo.");
  }
  const field = rejectedField(e);
  if (e instanceof RobleApiHttpException && e.statusCode === 400) {
    if (field === "password") return new AuthFailure("El servidor no aceptó esta contraseña. Prueba con otra.", field);
    if (field === "email") return new AuthFailure("El servidor no aceptó este correo. Revísalo.", field);
  }
  return new AuthFailure(errorMessage(e), field);
}

// Sesion: decide y traduce, no habla. Cualquier fallo sale como `AuthFailure`
// con el mensaje de `error_message.dart`.
export class AuthRepositoryImpl implements AuthRepository {
  constructor(
    private readonly source: AuthDataSource,
    private readonly photos: ProfilePhotoStore | null = null,
    private readonly accounts: AccountStore | null = null,
  ) {}

  onSessionExpired(listener: () => void) {
    return this.source.onSessionExpired(listener);
  }

  // Sin internet no se puede validar la sesion: se entra con la cuenta guardada
  // en el dispositivo, si es la misma. Al volver la conexion, si la sesion ya
  // no vale, Roble lo dice en la primera peticion y se vuelve a entrar.
  restoreSession(): Promise<AppUser | null> {
    return this.guard(async () => {
      try {
        if (!(await this.source.restoreSession())) {
          await this.accounts?.clear();
          return null;
        }
        return await this.remember(await this.source.currentUser());
      } catch (e) {
        const saved = isOfflineError(e) ? await this.accounts?.get(this.source.currentUserId) : null;
        if (!saved) throw e;
        return AccountMapper.toUser(saved);
      }
    });
  }

  private async remember(row: Row): Promise<AppUser> {
    await this.accounts?.save(row);
    return AccountMapper.toUser(row);
  }

  login(email: string, password: string) {
    return this.guard(async () => this.remember(await this.source.login(email.trim(), password)));
  }

  // Todo junto, credenciales y perfil: el perfil viaja en `extra`, y `extra`
  // solo se manda al crear la cuenta. Partirlo en dos llamadas dejaria cuentas
  // sin perfil.
  signUp(data: SignUpData) {
    return this.guard(async () => {
      const user = await this.source.register({
        email: data.email.trim(),
        password: data.password,
        name: data.name.trim(),
        extra: AccountMapper.toExtra(data),
      });
      const created = await this.remember(user);
      // La foto se queda en este dispositivo; si no se puede guardar, la cuenta
      // igual queda creada.
      if (data.photoUri && created.userId) await this.photos?.save(created.userId, data.photoUri).catch(() => undefined);
      return created;
    }, signUpFailure);
  }

  logout() {
    return this.guard(async () => {
      // Antes de ir al servidor: aunque falle, sin internet ya no se entra.
      await this.accounts?.clear();
      await this.source.logout();
    });
  }

  requestPasswordReset(email: string) {
    return this.guard(() => this.source.forgotPassword(email.trim()));
  }

  private async guard<T>(
    action: () => Promise<T>,
    toFailure: (e: unknown) => AuthFailure = (e) => new AuthFailure(errorMessage(e)),
  ): Promise<T> {
    try {
      return await action();
    } catch (e) {
      throw toFailure(e);
    }
  }
}
