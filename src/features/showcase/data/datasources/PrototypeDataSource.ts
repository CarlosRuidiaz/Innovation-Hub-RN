import { Row } from "@/src/core/roble/guard";

// Los prototipos publicados, en filas: la tabla `prototypes` de Roble (T10) o
// la memoria del modo local.
export interface PrototypeDataSource {
  readPrototypes(filters?: Row): Promise<Row[]>;
  createPrototype(row: Row): Promise<Row>;
}
