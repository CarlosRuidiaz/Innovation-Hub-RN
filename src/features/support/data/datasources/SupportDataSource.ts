import { Row } from "@/src/core/roble/guard";

// Las filas de `project_supports` (docs/tablas-roble.md).
export interface SupportDataSource {
  readSupports(filters: Row): Promise<Row[]>;
  createSupport(row: Row): Promise<Row>;
  updateSupport(id: string, changes: Row): Promise<void>;
}
