import { DummyData } from "@/src/core/data/dummyData";
import { Container } from "@/src/core/di/container";
import { TOKENS } from "@/src/core/di/tokens";
import { KoraSimulatedDataSource } from "./data/datasources/KoraSimulatedDataSource";
import { KoraRepositoryImpl } from "./data/repositories/KoraRepositoryImpl";

// Kora no habla con Roble: en los dos casos los dispositivos son simulados.
export function registerKora(c: Container) {
  c.register(TOKENS.KoraRepo, new KoraRepositoryImpl(new KoraSimulatedDataSource()));
}

// Con los datos en memoria, la misma espera simulada que las demas fuentes: las
// pruebas la ponen en cero.
export function registerKoraLocal(c: Container, data: DummyData) {
  c.register(TOKENS.KoraRepo, new KoraRepositoryImpl(new KoraSimulatedDataSource(data.latencyMs * 5)));
}
