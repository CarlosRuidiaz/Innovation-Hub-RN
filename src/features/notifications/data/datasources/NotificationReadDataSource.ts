import { Row } from "@/src/core/roble/guard";

// La tabla `notification_reads` en filas: una por usuario (`user_id`,
// `last_read_at`).
export interface NotificationReadDataSource {
  readReads(filters: Row): Promise<Row[]>;
  createRead(row: Row): Promise<Row>;
  updateRead(id: string, row: Row): Promise<Row>;
}
