import { DummyData } from "@/src/core/data/dummyData";
import { Container } from "@/src/core/di/container";
import { TOKENS } from "@/src/core/di/tokens";
import { BoardDeviceDataSource } from "./data/datasources/BoardDeviceDataSource";
import { BoardInMemoryDataSource } from "./data/datasources/BoardInMemoryDataSource";
import { BoardRepositoryImpl } from "./data/repositories/BoardRepositoryImpl";

// El tablero del equipo. En la app va en el dispositivo (ver
// `BoardDeviceDataSource`); con `start:local` y en las pruebas, en memoria.
export function registerBoard(c: Container) {
  c.register(TOKENS.BoardRepo, new BoardRepositoryImpl(new BoardDeviceDataSource()));
}

export function registerBoardLocal(c: Container, data: DummyData) {
  c.register(TOKENS.BoardRepo, new BoardRepositoryImpl(new BoardInMemoryDataSource(data)));
}
