import { Row } from "@/src/core/roble/guard";
import { boolOf, idOf, textOf } from "@/src/core/roble/rowFormat";
import { Support } from "../../domain/entities/Support";

// La tabla `project_supports`.
export const SupportMapper = {
  fromRow(row: Row): Support {
    return {
      id: idOf(row),
      projectId: textOf(row.project_id),
      userId: textOf(row.user_id),
      // Sin la columna, sigue activo.
      active: boolOf(row.active, true),
    };
  },

  toNewRow(s: Support): Row {
    return { project_id: s.projectId, user_id: s.userId, active: s.active };
  },
};
