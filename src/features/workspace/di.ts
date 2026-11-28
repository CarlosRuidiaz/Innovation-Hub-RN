import { DummyData } from "@/src/core/data/dummyData";
import { Container } from "@/src/core/di/container";
import { TOKENS } from "@/src/core/di/tokens";
import { RobleClient } from "@/src/core/roble/RobleClient";
import { GalleryDeviceDataSource } from "./data/datasources/GalleryDeviceDataSource";
import { GalleryInMemoryDataSource } from "./data/datasources/GalleryInMemoryDataSource";
import { TeamChatDeviceDataSource } from "./data/datasources/TeamChatDeviceDataSource";
import { TeamChatInMemoryDataSource } from "./data/datasources/TeamChatInMemoryDataSource";
import { WorkspaceInMemoryDataSource } from "./data/datasources/WorkspaceInMemoryDataSource";
import { WorkspaceRemoteDataSource } from "./data/datasources/WorkspaceRemoteDataSource";
import { GalleryRepositoryImpl } from "./data/repositories/GalleryRepositoryImpl";
import { TeamChatRepositoryImpl } from "./data/repositories/TeamChatRepositoryImpl";
import { WorkspaceRepositoryImpl } from "./data/repositories/WorkspaceRepositoryImpl";

// Registra el repositorio de hitos, avances y tareas, como `registerWorkspace()`
// en `lib/features/workspace/workspace_dependencies.dart` de Flutter.
// `appContainer.ts` y `localContainer.ts` solo llaman a estas dos funciones.

// Contra Roble, menos el chat (falta su tabla) y las fotos (Roble no recibe
// archivos), que se guardan en el dispositivo.
export function registerWorkspace(c: Container, client: RobleClient) {
  c.register(TOKENS.WorkspaceRepo, new WorkspaceRepositoryImpl(new WorkspaceRemoteDataSource(client)));
  c.register(TOKENS.TeamChatRepo, new TeamChatRepositoryImpl(new TeamChatDeviceDataSource()));
  c.register(TOKENS.GalleryRepo, new GalleryRepositoryImpl(new GalleryDeviceDataSource()));
}

// Con los datos en memoria.
export function registerWorkspaceLocal(c: Container, data: DummyData) {
  c.register(TOKENS.WorkspaceRepo, new WorkspaceRepositoryImpl(new WorkspaceInMemoryDataSource(data)));
  c.register(TOKENS.TeamChatRepo, new TeamChatRepositoryImpl(new TeamChatInMemoryDataSource(data)));
  c.register(TOKENS.GalleryRepo, new GalleryRepositoryImpl(new GalleryInMemoryDataSource(data)));
}
