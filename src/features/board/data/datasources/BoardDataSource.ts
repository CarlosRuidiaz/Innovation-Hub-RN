import { Row } from "@/src/core/roble/guard";

// Las filas de `board_items`: `project_id`, `kind`, `title`, `text`, `uri`,
// `duration_sec`, `author_name` y `created_at`.
export interface BoardDataSource {
  readItems(filters: Row): Promise<Row[]>;
  createItem(row: Row): Promise<Row>;
  deleteItem(id: string): Promise<void>;
}
