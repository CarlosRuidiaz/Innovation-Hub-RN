import { Profile } from "../entities/Profile";

// El perfil que otros pueden ver. El de la sesion viaja en la cuenta de Roble,
// que nadie mas puede leer; por eso cada quien deja una copia de lo publico
// (nombre, programa, rol, habilidades y presentacion) en `public_profiles`.
export interface PublicProfileRepository {
  // `null` si esa persona todavia no ha abierto la app con esta version. Nunca
  // falla: sin red o sin la tabla, tambien `null`.
  getProfile(userId: string): Promise<Profile | null>;

  // Deja a la vista lo publico del perfil de la sesion. Si ya estaba igual, no
  // escribe. Nunca falla: se intenta otra vez la proxima vez que se abra la app.
  saveMine(profile: Profile): Promise<void>;
}
