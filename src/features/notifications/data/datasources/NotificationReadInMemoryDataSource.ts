import { DummyData, matchesRow } from "@/src/core/data/dummyData";
import { Row } from "@/src/core/roble/guard";
import { NotificationReadDataSource } from "./NotificationReadDataSource";

// Las mismas filas, en memoria.
export class NotificationReadInMemoryDataSource implements NotificationReadDataSource {
  constructor(private readonly data: DummyData) {}

  async readReads(filters: Row) {
    await this.data.delay();
    return this.data.notificationReads.filter((r) => matchesRow(r, filters));
  }

  async createRead(row: Row) {
    await this.data.delay(0.5);
    const stored = { ...row, _id: this.data.nextId("nr") };
    this.data.notificationReads.push(stored);
    return stored;
  }

  async updateRead(id: string, row: Row) {
    await this.data.delay(0.5);
    const index = this.data.notificationReads.findIndex((r) => r._id === id);
    if (index < 0) throw new Error(`No existe la lectura ${id}`);
    this.data.notificationReads[index] = { ...this.data.notificationReads[index], ...row };
    return this.data.notificationReads[index];
  }
}
