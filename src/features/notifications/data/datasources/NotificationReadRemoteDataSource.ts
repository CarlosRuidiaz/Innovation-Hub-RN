import { Row } from "@/src/core/roble/guard";
import { RobleClient } from "@/src/core/roble/RobleClient";
import { NotificationReadDataSource } from "./NotificationReadDataSource";

// Habla con la tabla `notification_reads` de Roble. No decide nada.
export class NotificationReadRemoteDataSource implements NotificationReadDataSource {
  constructor(private readonly client: RobleClient) {}

  readReads(filters: Row) {
    return this.client.db.read(RobleClient.notificationReads, filters);
  }

  createRead(row: Row) {
    return this.client.db.create(RobleClient.notificationReads, row);
  }

  updateRead(id: string, row: Row) {
    return this.client.db.update(RobleClient.notificationReads, id, row);
  }
}
