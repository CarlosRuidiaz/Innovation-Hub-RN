import { Row } from "@/src/core/roble/guard";
import { dateOrNull, idOf, textOf, toFlutterIso } from "@/src/core/roble/rowFormat";
import { BoardItem, BoardItemKind } from "../../domain/entities/BoardItem";

const KINDS: readonly BoardItemKind[] = ["note", "image", "file", "audio", "video"];

// La tabla local `board_items`. Un tipo desconocido se lee como nota.
export const BoardItemMapper = {
  fromRow(row: Row): BoardItem {
    const kind = textOf(row.kind) as BoardItemKind;
    const duration = Number(row.duration_sec);
    return {
      id: idOf(row),
      projectId: textOf(row.project_id),
      kind: KINDS.includes(kind) ? kind : "note",
      title: textOf(row.title),
      text: textOf(row.text),
      uri: textOf(row.uri),
      durationSec: Number.isFinite(duration) && duration > 0 ? Math.round(duration) : 0,
      authorName: textOf(row.author_name),
      createdAt: dateOrNull(row.created_at) ?? new Date(0),
      // La llena Roble.
      ownerId: textOf(row._owner) || null,
    };
  },

  toNewRow(i: BoardItem): Row {
    return {
      project_id: i.projectId,
      kind: i.kind,
      title: i.title,
      text: i.text,
      uri: i.uri,
      duration_sec: i.durationSec,
      author_name: i.authorName,
      created_at: toFlutterIso(i.createdAt),
    };
  },
};
