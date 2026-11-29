import { DummyData } from "@/src/core/data/dummyData";
import { Container } from "@/src/core/di/container";
import { TOKENS } from "@/src/core/di/tokens";
import { RobleClient } from "@/src/core/roble/RobleClient";
import { SupportDeviceDataSource } from "./data/datasources/SupportDeviceDataSource";
import { SupportInMemoryDataSource } from "./data/datasources/SupportInMemoryDataSource";
import { SupportRemoteDataSource } from "./data/datasources/SupportRemoteDataSource";
import { SupportRepositoryImpl } from "./data/repositories/SupportRepositoryImpl";

// `EXPO_PUBLIC_SUPPORTS=roble` guarda los apoyos en la tabla `project_supports`
// de Roble (docs/tablas-roble.md). Sin la variable van en el dispositivo,
// porque la tabla todavia no esta creada. Cuando exista, se deja solo el
// remoto y se quita la variable.
const supportsInRoble = process.env.EXPO_PUBLIC_SUPPORTS === "roble";

// Contra Roble.
export function registerSupport(c: Container, client: RobleClient) {
  const source = supportsInRoble ? new SupportRemoteDataSource(client) : new SupportDeviceDataSource();
  c.register(TOKENS.SupportRepo, new SupportRepositoryImpl(source));
}

// Con los datos en memoria.
export function registerSupportLocal(c: Container, data: DummyData) {
  c.register(TOKENS.SupportRepo, new SupportRepositoryImpl(new SupportInMemoryDataSource(data)));
}
