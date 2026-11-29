import { Row } from "@/src/core/roble/guard";
import { BoardDataSource } from "./BoardDataSource";

// Las notas van a Roble, donde las ve todo el equipo; las imágenes, archivos,
// audios y videos se quedan en el dispositivo, porque Roble guarda archivos
// solo en un bucket y no hay ninguno (decisión del 2026-11-29). Las filas del
// dispositivo llevan el prefijo `local:` en su id para saber dónde borrarlas.
const LOCAL = "local:";

export class BoardSharedDataSource implements BoardDataSource {
  constructor(
    private readonly shared: BoardDataSource,
    private readonly device: BoardDataSource,
  ) {}

  async readItems(filters: Row) {
    const [shared, device] = await Promise.all([this.shared.readItems(filters), this.device.readItems(filters)]);
    return [...shared, ...device.map(asLocal)];
  }

  async createItem(row: Row) {
    if (row.kind === "note") return this.shared.createItem(row);
    return asLocal(await this.device.createItem(row));
  }

  deleteItem(id: string) {
    return id.startsWith(LOCAL) ? this.device.deleteItem(id.slice(LOCAL.length)) : this.shared.deleteItem(id);
  }
}

const asLocal = (row: Row): Row => ({ ...row, _id: `${LOCAL}${row._id}` });

// Si un elemento del tablero solo está en este dispositivo.
export const isDeviceOnly = (id: string | null) => id != null && id.startsWith(LOCAL);
