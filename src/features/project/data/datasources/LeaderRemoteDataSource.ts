import { Row } from "@/src/core/roble/guard";
import { RobleClient } from "@/src/core/roble/RobleClient";
import { LeaderDataSource } from "./LeaderDataSource";

// Habla con Roble. No decide nada y deja subir las excepciones.
export class LeaderRemoteDataSource implements LeaderDataSource {
  constructor(private readonly client: RobleClient) {}

  readLeaders(filters: Row) {
    return this.client.db.read(RobleClient.projectLeaders, filters);
  }

  createLeader(row: Row) {
    return this.client.db.create(RobleClient.projectLeaders, row);
  }

  readApplications(filters: Row) {
    return this.client.db.read(RobleClient.applications, filters);
  }

  readUpdates(filters: Row) {
    return this.client.db.read(RobleClient.progressUpdates, filters);
  }

  readMessages(filters: Row) {
    return this.client.db.read(RobleClient.teamMessages, filters);
  }

  readComments(filters: Row) {
    return this.client.db.read(RobleClient.comments, filters);
  }
}
