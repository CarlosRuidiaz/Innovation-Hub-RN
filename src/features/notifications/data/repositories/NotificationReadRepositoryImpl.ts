import { guardRoble } from "@/src/core/roble/guard";
import { dateOrNull, idOf, toFlutterIso } from "@/src/core/roble/rowFormat";
import { NotificationReadRepository } from "../../domain/repositories/NotificationReadRepository";
import { NotificationFailure } from "../../domain/NotificationFailure";
import { NotificationReadDataSource } from "../datasources/NotificationReadDataSource";

const failure = (m: string) => new NotificationFailure(m);

// Una fila por usuario: si ya hay, se actualiza; si no, se crea. Si hubiera
// varias (dos dispositivos a la vez), vale la mas reciente.
export class NotificationReadRepositoryImpl implements NotificationReadRepository {
  constructor(private readonly source: NotificationReadDataSource) {}

  getLastReadAt(userId: string) {
    return guardRoble(async () => {
      const dates = (await this.source.readReads({ user_id: userId }))
        .map((r) => dateOrNull(r.last_read_at))
        .filter((d): d is Date => d != null);
      return dates.length === 0 ? null : new Date(Math.max(...dates.map((d) => d.getTime())));
    }, failure);
  }

  markAllRead(userId: string, at: Date) {
    return guardRoble(async () => {
      const row = { user_id: userId, last_read_at: toFlutterIso(at) };
      const existing = await this.source.readReads({ user_id: userId });
      const id = existing.length > 0 ? idOf(existing[0]) : null;
      if (id) await this.source.updateRead(id, row);
      else await this.source.createRead(row);
    }, failure);
  }
}
