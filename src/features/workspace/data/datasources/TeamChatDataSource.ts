import { Row } from "@/src/core/roble/guard";

// En filas: tabla `team_messages`.
export interface TeamChatDataSource {
  readMessages(filters: Row): Promise<Row[]>;
  createMessage(row: Row): Promise<Row>;
}
