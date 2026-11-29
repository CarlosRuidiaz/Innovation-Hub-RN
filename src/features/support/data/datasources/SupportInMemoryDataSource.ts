import { DummyData, matchesRow } from "@/src/core/data/dummyData";
import { Row } from "@/src/core/roble/guard";
import { SupportDataSource } from "./SupportDataSource";

// Las mismas filas, servidas desde memoria.
export class SupportInMemoryDataSource implements SupportDataSource {
  constructor(private readonly data: DummyData) {}

  async readSupports(filters: Row) {
    await this.data.delay(0.5);
    return this.data.projectSupports.filter((r) => matchesRow(r, filters));
  }

  async createSupport(row: Row) {
    await this.data.delay(0.5);
    const stored = { ...row, _id: this.data.nextId("s") };
    this.data.projectSupports.push(stored);
    return stored;
  }

  async updateSupport(id: string, changes: Row) {
    await this.data.delay(0.5);
    const index = this.data.projectSupports.findIndex((r) => r._id === id);
    if (index < 0) throw new Error(`No existe el apoyo ${id}`);
    this.data.projectSupports[index] = { ...this.data.projectSupports[index], ...changes };
  }
}
