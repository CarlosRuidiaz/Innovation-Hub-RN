import { DummyData } from "@/src/core/data/dummyData";
import { Container } from "@/src/core/di/container";
import { TOKENS } from "@/src/core/di/tokens";
import { RobleClient } from "@/src/core/roble/RobleClient";
import { LeaderInMemoryDataSource } from "./data/datasources/LeaderInMemoryDataSource";
import { LeaderRemoteDataSource } from "./data/datasources/LeaderRemoteDataSource";
import { ProjectDeviceCacheDataSource } from "./data/datasources/ProjectCacheDataSource";
import { ProjectInMemoryDataSource } from "./data/datasources/ProjectInMemoryDataSource";
import { ProjectRemoteDataSource } from "./data/datasources/ProjectRemoteDataSource";
import { LeaderRepositoryImpl } from "./data/repositories/LeaderRepositoryImpl";
import { ProjectRepositoryImpl } from "./data/repositories/ProjectRepositoryImpl";

// Registra el repositorio de proyectos, como `registerProject()` en
// `lib/features/project/project_dependencies.dart` de Flutter.
// `appContainer.ts` y `localContainer.ts` solo llaman a estas dos funciones.

// Contra Roble.
export function registerProject(c: Container, client: RobleClient) {
  c.register(TOKENS.ProjectRepo, new ProjectRepositoryImpl(new ProjectRemoteDataSource(client), new ProjectDeviceCacheDataSource()));
  c.register(TOKENS.LeaderRepo, new LeaderRepositoryImpl(new LeaderRemoteDataSource(client)));
}

// Con los datos en memoria.
export function registerProjectLocal(c: Container, data: DummyData) {
  c.register(TOKENS.ProjectRepo, new ProjectRepositoryImpl(new ProjectInMemoryDataSource(data)));
  c.register(TOKENS.LeaderRepo, new LeaderRepositoryImpl(new LeaderInMemoryDataSource(data)));
}
