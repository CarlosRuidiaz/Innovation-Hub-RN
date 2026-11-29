import { DummyData } from "@/src/core/data/dummyData";
import { AccountStore } from "@/src/core/data/AccountStore";
import { ProfilePhotoStore } from "@/src/core/data/ProfilePhotoStore";
import { Container } from "@/src/core/di/container";
import { TOKENS } from "@/src/core/di/tokens";
import { RobleClient } from "@/src/core/roble/RobleClient";
import { ProfileEditsInMemoryDataSource } from "./data/datasources/ProfileEditsInMemoryDataSource";
import { ProfileEditsRemoteDataSource } from "./data/datasources/ProfileEditsRemoteDataSource";
import { ProfileEditsStore } from "./data/datasources/ProfileEditsStore";
import { ProfileInMemoryDataSource } from "./data/datasources/ProfileInMemoryDataSource";
import { ProfileRemoteDataSource } from "./data/datasources/ProfileRemoteDataSource";
import { ProfileEditsRepositoryImpl } from "./data/repositories/ProfileEditsRepositoryImpl";
import { ProfileRepositoryImpl } from "./data/repositories/ProfileRepositoryImpl";

// Registra el repositorio del perfil de la sesion, como `registerProfile()` en
// `lib/features/profile/profile_dependencies.dart` de Flutter.
// `appContainer.ts` y `localContainer.ts` solo llaman a estas dos funciones.

// Contra Roble.
export function registerProfile(c: Container, client: RobleClient) {
  c.register(TOKENS.ProfileRepo, new ProfileRepositoryImpl(new ProfileRemoteDataSource(client), new ProfilePhotoStore(), new AccountStore()));
  c.register(TOKENS.ProfileEditsRepo, new ProfileEditsRepositoryImpl(new ProfileEditsRemoteDataSource(client), new ProfileEditsStore()));
}

// Con los datos en memoria.
export function registerProfileLocal(c: Container, data: DummyData) {
  c.register(TOKENS.ProfileRepo, new ProfileRepositoryImpl(new ProfileInMemoryDataSource(data), new ProfilePhotoStore()));
  c.register(TOKENS.ProfileEditsRepo, new ProfileEditsRepositoryImpl(new ProfileEditsInMemoryDataSource(data)));
}
