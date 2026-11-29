import { DummyData, matchesRow } from "@/src/core/data/dummyData";
import { Row } from "@/src/core/roble/guard";
import { LeaderDataSource } from "./LeaderDataSource";

// Las mismas filas, servidas desde memoria.
export class LeaderInMemoryDataSource implements LeaderDataSource {
  constructor(private readonly data: DummyData) {}

  readLeaders(filters: Row) {
    return this.read(this.data.projectLeaders, filters);
  }

  async createLeader(row: Row) {
    await this.data.delay(0.5);
    const stored = { ...row, _id: this.data.nextId("pl") };
    this.data.projectLeaders.push(stored);
    return stored;
  }

  readApplications(filters: Row) {
    return this.read(this.data.applications, filters);
  }

  readUpdates(filters: Row) {
    return this.read(this.data.progressUpdates, filters);
  }

  readMessages(filters: Row) {
    return this.read(this.data.teamMessages, filters);
  }

  readComments(filters: Row) {
    return this.read(this.data.comments, filters);
  }

  private async read(rows: Row[], filters: Row) {
    await this.data.delay(0.5);
    return rows.filter((r) => matchesRow(r, filters));
  }
}
