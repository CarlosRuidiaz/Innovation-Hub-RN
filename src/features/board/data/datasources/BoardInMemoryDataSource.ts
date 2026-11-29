import { DummyData, matchesRow } from "@/src/core/data/dummyData";
import { Row } from "@/src/core/roble/guard";
import { BoardDataSource } from "./BoardDataSource";

// Las mismas filas en memoria (`npm run start:local` y las pruebas). Arranca
// con una nota en el proyecto 3, del que es parte la cuenta de la demo.
export class BoardInMemoryDataSource implements BoardDataSource {
  private readonly rows: Row[] = [
    {
      _id: "bi1",
      project_id: "3",
      kind: "note",
      title: "Ideas para el sensor",
      text: "Probar la lectura cada 30 minutos.\nPedir el kit de pH al laboratorio.",
      uri: "",
      duration_sec: 0,
      author_name: "Ana Pérez",
      created_at: "2026-11-20T10:00:00.000",
    },
  ];
  private next = 2;

  constructor(private readonly data: DummyData) {}

  async readItems(filters: Row) {
    await this.data.delay();
    return this.rows.filter((r) => matchesRow(r, filters));
  }

  async createItem(row: Row) {
    await this.data.delay(0.5);
    const stored = { ...row, _id: `bi${this.next++}` };
    this.rows.push(stored);
    return stored;
  }

  async deleteItem(id: string) {
    await this.data.delay(0.5);
    const i = this.rows.findIndex((r) => r._id === id);
    if (i >= 0) this.rows.splice(i, 1);
  }
}
