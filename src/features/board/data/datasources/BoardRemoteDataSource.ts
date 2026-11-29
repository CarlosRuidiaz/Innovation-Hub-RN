import { Row } from "@/src/core/roble/guard";
import { RobleClient } from "@/src/core/roble/RobleClient";
import { BoardDataSource } from "./BoardDataSource";

// Habla con la tabla `board_items` de Roble: solo las notas, que no llevan
// archivo y las ve todo el equipo. No decide nada.
export class BoardRemoteDataSource implements BoardDataSource {
  constructor(private readonly client: RobleClient) {}

  readItems(filters: Row) {
    return this.client.db.read(RobleClient.boardItems, filters);
  }

  createItem(row: Row) {
    return this.client.db.create(RobleClient.boardItems, row);
  }

  async deleteItem(id: string) {
    await this.client.db.delete(RobleClient.boardItems, id);
  }
}
