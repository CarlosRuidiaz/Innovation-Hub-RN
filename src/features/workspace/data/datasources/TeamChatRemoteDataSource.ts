import { Row } from "@/src/core/roble/guard";
import { RobleClient } from "@/src/core/roble/RobleClient";
import { TeamChatDataSource } from "./TeamChatDataSource";

// Habla con Roble sobre el chat del equipo. No decide nada y deja subir las
// excepciones.
export class TeamChatRemoteDataSource implements TeamChatDataSource {
  constructor(private readonly client: RobleClient) {}

  readMessages(filters: Row) {
    return this.client.db.read(RobleClient.teamMessages, filters);
  }

  createMessage(row: Row) {
    return this.client.db.create(RobleClient.teamMessages, row);
  }
}
