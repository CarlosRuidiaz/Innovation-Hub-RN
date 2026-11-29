import { ProfilePhotoStore } from "@/src/core/data/ProfilePhotoStore";
import { guardRoble } from "@/src/core/roble/guard";
import { Profile } from "../../domain/entities/Profile";
import { ProfileFailure } from "../../domain/ProfileFailure";
import { ProfileRepository } from "../../domain/repositories/ProfileRepository";
import { ProfileDataSource } from "../datasources/ProfileDataSource";
import { ProfileMapper } from "../mappers/ProfileMapper";

const failure = (m: string) => new ProfileFailure(m);

// El perfil de la sesion: decide y traduce, no habla.
export class ProfileRepositoryImpl implements ProfileRepository {
  constructor(
    private readonly source: ProfileDataSource,
    private readonly photos: ProfilePhotoStore | null = null,
  ) {}

  // Sin sesion no hay perfil. Devolver uno vacio dejaria proyectos sin lider y
  // postulaciones sin dueño, que es peor que fallar aqui.
  getCurrentProfile(): Promise<Profile> {
    if (!this.source.isLoggedIn) {
      return Promise.reject(failure("No hay sesión activa: no se puede resolver el perfil actual."));
    }
    return guardRoble(async () => {
      const profile = ProfileMapper.fromRow(await this.source.currentUser());
      // Las cuentas de antes traen la foto en Roble; las nuevas, en el dispositivo.
      if (profile.photoUri || !profile.id || !this.photos) return profile;
      return { ...profile, photoUri: await this.photos.get(profile.id) };
    }, failure);
  }
}
