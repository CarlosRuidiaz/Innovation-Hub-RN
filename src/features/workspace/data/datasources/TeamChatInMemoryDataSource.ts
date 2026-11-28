import { DummyData, matchesRow } from "@/src/core/data/dummyData";
import { Row } from "@/src/core/roble/guard";
import { TeamChatDataSource } from "./TeamChatDataSource";

// Las mismas filas, servidas desde memoria.
export class TeamChatInMemoryDataSource implements TeamChatDataSource {
  constructor(private readonly data: DummyData) {}

  async readMessages(filters: Row) {
    await this.data.delay();
    return this.data.teamMessages.filter((r) => matchesRow(r, filters));
  }

  async createMessage(row: Row) {
    await this.data.delay(0.5);
    const stored = { ...row, _id: this.data.nextId("tm") };
    this.data.teamMessages.push(stored);
    return stored;
  }
}
