import { Row } from "@/src/core/roble/guard";

// En filas: tabla `project_leaders`. Las demas lecturas son de tablas que ya
// guardan el nombre de quien escribio cada fila.
export interface LeaderDataSource {
  readLeaders(filters: Row): Promise<Row[]>;
  createLeader(row: Row): Promise<Row>;
  readApplications(filters: Row): Promise<Row[]>;
  readUpdates(filters: Row): Promise<Row[]>;
  readMessages(filters: Row): Promise<Row[]>;
  readComments(filters: Row): Promise<Row[]>;
}
