import AsyncStorage from "@react-native-async-storage/async-storage";

import { Row } from "@/src/core/roble/guard";

// T13: la ultima lista de proyectos que llego bien, guardada en el
// dispositivo. Sin conexion, la cartelera muestra esta («estás viendo
// proyectos guardados»). Se guardan las filas tal como vienen, para que el
// mapper las lea igual que las de Roble.
export type SavedProjects = { projects: Row[]; types: Row[] };

export interface ProjectCacheDataSource {
  save(saved: SavedProjects): Promise<void>;
  load(): Promise<SavedProjects | null>;
}

export class ProjectDeviceCacheDataSource implements ProjectCacheDataSource {
  constructor(private readonly key = "innovation-hub.projects_cache") {}

  async save(saved: SavedProjects): Promise<void> {
    await AsyncStorage.setItem(this.key, JSON.stringify(saved));
  }

  async load(): Promise<SavedProjects | null> {
    const text = await AsyncStorage.getItem(this.key);
    if (text == null) return null;
    try {
      const parsed = JSON.parse(text) as Partial<SavedProjects>;
      if (!Array.isArray(parsed.projects)) return null;
      return { projects: parsed.projects, types: Array.isArray(parsed.types) ? parsed.types : [] };
    } catch {
      // Un guardado dañado es como no tener nada guardado.
      return null;
    }
  }
}
