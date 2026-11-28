import { Row } from "@/src/core/roble/guard";
import { dateOrNull, idOf, textOf, toFlutterIso } from "@/src/core/roble/rowFormat";
import { TeamMessage } from "../../domain/entities/TeamMessage";

// La tabla `team_messages`.
export const TeamMessageMapper = {
  fromRow(row: Row): TeamMessage {
    return {
      id: idOf(row),
      projectId: textOf(row.project_id),
      authorId: textOf(row.author_id),
      authorName: textOf(row.author_name),
      text: textOf(row.text),
      createdAt: dateOrNull(row.created_at) ?? new Date(0),
    };
  },

  toNewRow(m: TeamMessage): Row {
    return {
      project_id: m.projectId,
      author_id: m.authorId,
      author_name: m.authorName,
      text: m.text,
      created_at: toFlutterIso(m.createdAt),
    };
  },
};
