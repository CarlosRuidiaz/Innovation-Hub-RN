import { DummyData } from "@/src/core/data/dummyData";
import { Container } from "@/src/core/di/container";
import { TOKENS } from "@/src/core/di/tokens";
import { RobleClient } from "@/src/core/roble/RobleClient";
import { NotificationReadInMemoryDataSource } from "./data/datasources/NotificationReadInMemoryDataSource";
import { NotificationReadRemoteDataSource } from "./data/datasources/NotificationReadRemoteDataSource";
import { NotificationReadRepositoryImpl } from "./data/repositories/NotificationReadRepositoryImpl";

// Hasta cuando leyo cada usuario sus notificaciones (T13). Los avisos en si no
// tienen repositorio: el viewmodel los calcula con los de las demas
// funcionalidades.

// Contra Roble: tabla `notification_reads`.
export function registerNotifications(c: Container, client: RobleClient) {
  c.register(TOKENS.NotificationReadRepo, new NotificationReadRepositoryImpl(new NotificationReadRemoteDataSource(client)));
}

// Con los datos en memoria.
export function registerNotificationsLocal(c: Container, data: DummyData) {
  c.register(TOKENS.NotificationReadRepo, new NotificationReadRepositoryImpl(new NotificationReadInMemoryDataSource(data)));
}
