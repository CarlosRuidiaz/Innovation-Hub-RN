import { LocalRows } from "@/src/core/data/LocalRows";
import { Row } from "@/src/core/roble/guard";
import { BoardDataSource } from "./BoardDataSource";

// El tablero guardado solo en este dispositivo, como las fotos de la Galeria:
// casi todo lo que lleva son archivos (imagenes, audios, videos) y Roble solo
// los guarda en un bucket conectado al proyecto, que no hay.
export class BoardDeviceDataSource implements BoardDataSource {
  private readonly rows = new LocalRows("innovation-hub.board_items");

  readItems(filters: Row) {
    return this.rows.read(filters);
  }

  createItem(row: Row) {
    return this.rows.create(row);
  }

  deleteItem(id: string) {
    return this.rows.delete(id);
  }
}
