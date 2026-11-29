import { Row } from "@/src/core/roble/guard";

// En filas: tabla `profile_edits`, una por persona.
export interface ProfileEditsDataSource {
  readEdits(filters: Row): Promise<Row[]>;
  createEdits(row: Row): Promise<Row>;
  updateEdits(id: string, changes: Row): Promise<void>;
}
