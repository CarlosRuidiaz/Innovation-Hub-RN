import { Row, textOrNull } from "@/src/core/roble/guard";
import { boolOf, textOf } from "@/src/core/roble/rowFormat";
import { KoraDevice } from "../../domain/entities/KoraDevice";
import { KoraDocument } from "../../domain/entities/KoraDocument";

export const KoraMapper = {
  deviceFromRow: (row: Row): KoraDevice => ({
    id: textOf(row._id),
    kind: row.kind === "pen" ? "pen" : "touch",
    name: textOf(row.name),
    connected: boolOf(row.connected),
  }),

  documentFromRow: (row: Row): KoraDocument => ({
    id: textOf(row._id),
    kind: row.kind === "pen" || row.kind === "pdf" ? row.kind : "touch",
    title: textOf(row.title),
    description: textOf(row.description),
    link: textOf(row.link),
    innovationType: textOrNull(row.innovation_type),
  }),
};
