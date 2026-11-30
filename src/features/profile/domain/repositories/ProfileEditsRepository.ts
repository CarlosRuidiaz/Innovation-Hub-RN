import { ProfileEdits } from "../entities/ProfileEdits";

export interface ProfileEditsRepository {
  // Lo ultimo que se vio en este dispositivo, sin ir al servidor. No falla.
  getSaved(userId: string): Promise<ProfileEdits | null>;

  // Lo guardado en Roble. `null` si nunca ha editado. Lanza si no se pudo leer:
  // «no se sabe» no es «no ha editado».
  get(userId: string): Promise<ProfileEdits | null>;

  // Lanza `ProfileFailure` si no se pudo guardar.
  save(userId: string, edits: ProfileEdits): Promise<void>;
}
