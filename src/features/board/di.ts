import { DummyData } from "@/src/core/data/dummyData";
import { RobleClient } from "@/src/core/roble/RobleClient";
import { Container } from "@/src/core/di/container";
import { TOKENS } from "@/src/core/di/tokens";
import { BoardDeviceDataSource } from "./data/datasources/BoardDeviceDataSource";
import { BoardInMemoryDataSource } from "./data/datasources/BoardInMemoryDataSource";
import { BoardRemoteDataSource } from "./data/datasources/BoardRemoteDataSource";
import { BoardSharedDataSource } from "./data/datasources/BoardSharedDataSource";
import { BoardRepositoryImpl } from "./data/repositories/BoardRepositoryImpl";

// El tablero del equipo. Con Roble, las notas van a la tabla `board_items` y
// lo demás al dispositivo (ver `BoardSharedDataSource`); con `start:local` y
// en las pruebas, todo en memoria.
export function registerBoard(c: Container, client: RobleClient) {
  c.register(
    TOKENS.BoardRepo,
    new BoardRepositoryImpl(new BoardSharedDataSource(new BoardRemoteDataSource(client), new BoardDeviceDataSource())),
  );
}

export function registerBoardLocal(c: Container, data: DummyData) {
  c.register(TOKENS.BoardRepo, new BoardRepositoryImpl(new BoardInMemoryDataSource(data)));
}
