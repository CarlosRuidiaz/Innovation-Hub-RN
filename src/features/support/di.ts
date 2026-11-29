import { DummyData } from "@/src/core/data/dummyData";
import { Container } from "@/src/core/di/container";
import { TOKENS } from "@/src/core/di/tokens";
import { RobleClient } from "@/src/core/roble/RobleClient";
import { SupportInMemoryDataSource } from "./data/datasources/SupportInMemoryDataSource";
import { SupportRemoteDataSource } from "./data/datasources/SupportRemoteDataSource";
import { SupportRepositoryImpl } from "./data/repositories/SupportRepositoryImpl";

// Registra el repositorio de los apoyos. `appContainer.ts` y
// `localContainer.ts` solo llaman a estas dos funciones.

// Contra Roble: la tabla `project_supports` (docs/tablas-roble.md).
export function registerSupport(c: Container, client: RobleClient) {
  c.register(TOKENS.SupportRepo, new SupportRepositoryImpl(new SupportRemoteDataSource(client)));
}

// Con los datos en memoria.
export function registerSupportLocal(c: Container, data: DummyData) {
  c.register(TOKENS.SupportRepo, new SupportRepositoryImpl(new SupportInMemoryDataSource(data)));
}
