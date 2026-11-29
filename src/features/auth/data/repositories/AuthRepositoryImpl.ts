import { ProfilePhotoStore } from "@/src/core/data/ProfilePhotoStore";
import { errorMessage } from "@/src/core/roble/errorMessage";
import { AuthFailure } from "../../domain/AuthFailure";
import { AppUser, SignUpData } from "../../domain/entities/AppUser";
import { AuthRepository } from "../../domain/repositories/AuthRepository";
import { AuthDataSource } from "../datasources/AuthDataSource";
import { AccountMapper } from "../mappers/AccountMapper";

// Sesion: decide y traduce, no habla. Cualquier fallo sale como `AuthFailure`
// con el mensaje de `error_message.dart`.
export class AuthRepositoryImpl implements AuthRepository {
  constructor(
    private readonly source: AuthDataSource,
    private readonly photos: ProfilePhotoStore | null = null,
  ) {}

  onSessionExpired(listener: () => void) {
    return this.source.onSessionExpired(listener);
  }

  restoreSession(): Promise<AppUser | null> {
    return this.guard(async () => {
      if (!(await this.source.restoreSession())) return null;
      return AccountMapper.toUser(await this.source.currentUser());
    });
  }

  login(email: string, password: string) {
    return this.guard(async () => AccountMapper.toUser(await this.source.login(email.trim(), password)));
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
      const created = AccountMapper.toUser(user);
      // La foto se queda en este dispositivo; si no se puede guardar, la cuenta
      // igual queda creada.
      if (data.photoUri && created.userId) await this.photos?.save(created.userId, data.photoUri).catch(() => undefined);
      return created;
    });
  }

  logout() {
    return this.guard(() => this.source.logout());
  }

  requestPasswordReset(email: string) {
    return this.guard(() => this.source.forgotPassword(email.trim()));
  }

  private async guard<T>(action: () => Promise<T>): Promise<T> {
    try {
      return await action();
    } catch (e) {
      throw new AuthFailure(errorMessage(e));
    }
  }
}
