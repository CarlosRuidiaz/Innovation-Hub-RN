import { LocalRows } from "@/src/core/data/LocalRows";
import { Row } from "@/src/core/roble/guard";
import { SupportDataSource } from "./SupportDataSource";

// Los apoyos guardados solo en el dispositivo, mientras no exista la tabla
// `project_supports` en Roble: cada quien ve los suyos, nadie mas.
export class SupportDeviceDataSource implements SupportDataSource {
  private readonly rows = new LocalRows("kora.projectSupports");

  readSupports(filters: Row) {
    return this.rows.read(filters);
  }

  createSupport(row: Row) {
    return this.rows.create(row);
  }

  updateSupport(id: string, changes: Row) {
    return this.rows.update(id, changes);
  }
}
