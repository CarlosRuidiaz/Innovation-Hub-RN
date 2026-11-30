import { Row } from "@/src/core/roble/guard";

// En filas: tabla `public_profiles` (docs/tablas-roble.md).
export interface PublicProfileDataSource {
  read(filters: Row): Promise<Row[]>;
  create(row: Row): Promise<Row>;
  update(id: string, row: Row): Promise<Row>;
}
