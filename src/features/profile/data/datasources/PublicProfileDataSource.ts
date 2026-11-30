import { Row } from "@/src/core/roble/guard";

// En filas: tabla `public_profiles`.
export interface PublicProfileDataSource {
  read(filters: Row): Promise<Row[]>;
  create(row: Row): Promise<Row>;
  update(id: string, row: Row): Promise<Row>;
}
