import { LocalRows } from "@/src/core/data/LocalRows";
import { Row } from "@/src/core/roble/guard";
import { TeamChatDataSource } from "./TeamChatDataSource";

// El chat guardado solo en este dispositivo, mientras se crea la tabla
// `team_messages` en Roble. Cuando exista, `di.ts` pasa a registrar la fuente
// remota y nada mas cambia.
export class TeamChatDeviceDataSource implements TeamChatDataSource {
  private readonly rows = new LocalRows("innovation-hub.team_messages");

  readMessages(filters: Row) {
    return this.rows.read(filters);
  }

  createMessage(row: Row) {
    return this.rows.create(row);
  }
}
