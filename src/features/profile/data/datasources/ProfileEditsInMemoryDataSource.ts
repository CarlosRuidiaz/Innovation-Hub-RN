import { DummyData, matchesRow } from "@/src/core/data/dummyData";
import { Row } from "@/src/core/roble/guard";
import { ProfileEditsDataSource } from "./ProfileEditsDataSource";

// Las mismas filas, servidas desde memoria.
export class ProfileEditsInMemoryDataSource implements ProfileEditsDataSource {
  constructor(private readonly data: DummyData) {}

  async readEdits(filters: Row) {
    await this.data.delay(0.5);
    return this.data.profileEdits.filter((r) => matchesRow(r, filters));
  }

  async createEdits(row: Row) {
    await this.data.delay(0.5);
    const stored = { ...row, _id: this.data.nextId("pe") };
    this.data.profileEdits.push(stored);
    return stored;
  }

  async updateEdits(id: string, changes: Row) {
    await this.data.delay(0.5);
    this.data.profileEdits = this.data.profileEdits.map((r) => (r._id === id ? { ...r, ...changes } : r));
  }
}
