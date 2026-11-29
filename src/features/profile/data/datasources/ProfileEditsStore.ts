import AsyncStorage from "@react-native-async-storage/async-storage";

import { Row } from "@/src/core/roble/guard";

// Lo ultimo que se vio de `profile_edits`, por cuenta, para mostrar el perfil
// editado al instante y sin conexion. Es un extra: nunca falla.
export class ProfileEditsStore {
  constructor(private readonly prefix = "innovation-hub.profile_edits.") {}

  async get(userId: string): Promise<Row | null> {
    try {
      const row: unknown = JSON.parse((await AsyncStorage.getItem(this.prefix + userId)) ?? "null");
      return row != null && typeof row === "object" ? (row as Row) : null;
    } catch {
      return null;
    }
  }

  async save(userId: string, row: Row | null): Promise<void> {
    try {
      if (row) await AsyncStorage.setItem(this.prefix + userId, JSON.stringify(row));
      else await AsyncStorage.removeItem(this.prefix + userId);
    } catch {
      // Sin el guardado, la proxima vez se pide a Roble.
    }
  }
}
