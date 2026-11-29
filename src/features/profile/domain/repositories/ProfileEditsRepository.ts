import { ProfileEdits } from "../entities/ProfileEdits";

export interface ProfileEditsRepository {
  // Lo ultimo que se vio en este dispositivo, sin ir al servidor. No falla.
  getSaved(userId: string): Promise<ProfileEdits | null>;

  // Lo guardado. `null` si nunca ha editado. No falla: sin red (o sin la tabla)
  // es lo ultimo que se vio, y el perfil se muestra igual.
  get(userId: string): Promise<ProfileEdits | null>;

  // Lanza `ProfileFailure` si no se pudo guardar.
  save(userId: string, edits: ProfileEdits): Promise<void>;
}
