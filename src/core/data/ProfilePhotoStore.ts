import AsyncStorage from "@react-native-async-storage/async-storage";

// La foto del perfil, guardada solo en el dispositivo por cuenta. Antes iba en
// la cuenta de Roble como ruta local: no servía en otro dispositivo y en el
// navegador la ruta podía traer la imagen entera (2026-11-29). Vuelve a Roble
// cuando haya un bucket.
export class ProfilePhotoStore {
  constructor(private readonly prefix = "innovation-hub.profile_photo.") {}

  async save(userId: string, uri: string): Promise<void> {
    await AsyncStorage.setItem(this.prefix + userId, uri);
  }

  async get(userId: string): Promise<string | null> {
    try {
      const uri = await AsyncStorage.getItem(this.prefix + userId);
      return uri && uri.length > 0 ? uri : null;
    } catch {
      return null;
    }
  }
}
