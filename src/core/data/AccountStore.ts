import AsyncStorage from "@react-native-async-storage/async-storage";

import { Row } from "../roble/guard";

// La ultima cuenta que entro en este dispositivo, para abrir la app sin
// conexion. Solo los datos del perfil: los tokens los guarda el cliente de
// Roble. Se borra al cerrar sesion.
export class AccountStore {
  constructor(private readonly key = "innovation-hub.account") {}

  // Guardarla es un extra: si falla, la sesion sigue igual.
  async save({ userId, email, name, extra }: Row): Promise<void> {
    if (!userId) return;
    await AsyncStorage.setItem(this.key, JSON.stringify({ userId, email, name, extra })).catch(() => undefined);
  }

  // La cuenta guardada, solo si es la de `userId`.
  async get(userId: string | null): Promise<Row | null> {
    if (!userId) return null;
    try {
      const row: unknown = JSON.parse((await AsyncStorage.getItem(this.key)) ?? "null");
      return row != null && typeof row === "object" && (row as Row).userId === userId ? (row as Row) : null;
    } catch {
      return null;
    }
  }

  async clear(): Promise<void> {
    await AsyncStorage.removeItem(this.key).catch(() => undefined);
  }
}
