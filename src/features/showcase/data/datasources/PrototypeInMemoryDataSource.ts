import { matchesRow } from "@/src/core/data/dummyData";
import { Row } from "@/src/core/roble/guard";
import { PrototypeDataSource } from "./PrototypeDataSource";

// Donde viven las filas: el `DummyData` del modo local, o una lista propia.
type Store = {
  prototypes: Row[];
  nextId(prefix: string): string;
  delay(factor?: number): Promise<void>;
};

// Los prototipos servidos desde memoria: en el modo local, el `DummyData` con
// los prototipos sembrados; en las pruebas que no los necesitan,
// `PrototypeInMemoryDataSource.empty()`.
export class PrototypeInMemoryDataSource implements PrototypeDataSource {
  constructor(private readonly store: Store) {}

  static empty() {
    let counter = 0;
    return new PrototypeInMemoryDataSource({
      prototypes: [],
      nextId: (prefix) => `${prefix}_${++counter}`,
      delay: async () => {},
    });
  }

  async readPrototypes(filters?: Row) {
    await this.store.delay();
    return this.store.prototypes.filter((r) => matchesRow(r, filters));
  }

  async createPrototype(row: Row) {
    await this.store.delay(0.5);
    const stored = { ...row, _id: this.store.nextId("proto") };
    this.store.prototypes.push(stored);
    return stored;
  }
}
