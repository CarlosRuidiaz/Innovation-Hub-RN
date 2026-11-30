import { DummyData } from "@/src/core/data/dummyData";
import { AccountStore } from "@/src/core/data/AccountStore";
import { ProfilePhotoStore } from "@/src/core/data/ProfilePhotoStore";
import { Container } from "@/src/core/di/container";
import { TOKENS } from "@/src/core/di/tokens";
import { RobleClient } from "@/src/core/roble/RobleClient";
import { ProfileInMemoryDataSource } from "./data/datasources/ProfileInMemoryDataSource";
import { ProfileRemoteDataSource } from "./data/datasources/ProfileRemoteDataSource";
import { ProfileRepositoryImpl } from "./data/repositories/ProfileRepositoryImpl";
import { PublicProfileInMemoryDataSource } from "./data/datasources/PublicProfileInMemoryDataSource";
import { PublicProfileRemoteDataSource } from "./data/datasources/PublicProfileRemoteDataSource";
import { PublicProfileRepositoryImpl } from "./data/repositories/PublicProfileRepositoryImpl";

// Registra el repositorio del perfil de la sesion, como `registerProfile()` en
// `lib/features/profile/profile_dependencies.dart` de Flutter.
// `appContainer.ts` y `localContainer.ts` solo llaman a estas dos funciones.

// Contra Roble.
export function registerProfile(c: Container, client: RobleClient) {
  c.register(TOKENS.ProfileRepo, new ProfileRepositoryImpl(new ProfileRemoteDataSource(client), new ProfilePhotoStore(), new AccountStore()));
  c.register(TOKENS.PublicProfileRepo, new PublicProfileRepositoryImpl(new PublicProfileRemoteDataSource(client)));
}

// Con los datos en memoria.
export function registerProfileLocal(c: Container, data: DummyData) {
  c.register(TOKENS.ProfileRepo, new ProfileRepositoryImpl(new ProfileInMemoryDataSource(data), new ProfilePhotoStore()));
  c.register(TOKENS.PublicProfileRepo, new PublicProfileRepositoryImpl(new PublicProfileInMemoryDataSource(data)));
}
