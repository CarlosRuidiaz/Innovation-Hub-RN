import AsyncStorage from "@react-native-async-storage/async-storage";

import { Row } from "../roble/guard";
import { matchesRow } from "./dummyData";

// Una tabla guardada solo en el dispositivo, con la misma forma que una de
// Roble: filas con `_id` que se leen por igualdad de columnas. Es para lo que
// no se puede subir todavia (las fotos): nadie mas la ve.
export class LocalRows {
  // Las escrituras van en fila: dos seguidas no se pisan.
  private pending: Promise<unknown> = Promise.resolve();

  constructor(private readonly key: string) {}

  async read(filters: Row): Promise<Row[]> {
    await this.pending.catch(() => undefined);
    return (await this.all()).filter((r) => matchesRow(r, filters));
  }

  create(row: Row): Promise<Row> {
    const write = this.pending.catch(() => undefined).then(async () => {
      const rows = await this.all();
      const stored = { ...row, _id: `${Date.now()}_${rows.length}` };
      await AsyncStorage.setItem(this.key, JSON.stringify([...rows, stored]));
      return stored;
    });
    this.pending = write;
    return write;
  }

  // Cambia las columnas de una fila. Si no existe, no hace nada.
  update(id: string, changes: Row): Promise<void> {
    const write = this.pending.catch(() => undefined).then(async () => {
      const rows = await this.all();
      const next = rows.map((r) => (r._id === id ? { ...r, ...changes } : r));
      await AsyncStorage.setItem(this.key, JSON.stringify(next));
    });
    this.pending = write;
    return write;
  }

  private async all(): Promise<Row[]> {
    const text = await AsyncStorage.getItem(this.key);
    if (text == null) return [];
    try {
      const rows: unknown = JSON.parse(text);
      return Array.isArray(rows) ? rows : [];
    } catch {
      // Un guardado dañado es una tabla vacia.
      return [];
    }
  }
}
