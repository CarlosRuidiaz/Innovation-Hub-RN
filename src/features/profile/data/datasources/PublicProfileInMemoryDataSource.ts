import { DummyData, matchesRow } from "@/src/core/data/dummyData";
import { Row } from "@/src/core/roble/guard";
import { PublicProfileDataSource } from "./PublicProfileDataSource";

// Las mismas filas, en memoria.
export class PublicProfileInMemoryDataSource implements PublicProfileDataSource {
  constructor(private readonly data: DummyData) {}

  async read(filters: Row) {
    await this.data.delay(0.5);
    return this.data.publicProfiles.filter((r) => matchesRow(r, filters));
  }

  async create(row: Row) {
    await this.data.delay(0.5);
    const stored = { ...row, _id: this.data.nextId("pp") };
    this.data.publicProfiles.push(stored);
    return stored;
  }

  async update(id: string, row: Row) {
    await this.data.delay(0.5);
    const index = this.data.publicProfiles.findIndex((r) => r._id === id);
    if (index < 0) throw new Error(`No existe el perfil ${id}`);
    this.data.publicProfiles[index] = { ...this.data.publicProfiles[index], ...row };
    return this.data.publicProfiles[index];
  }
}
