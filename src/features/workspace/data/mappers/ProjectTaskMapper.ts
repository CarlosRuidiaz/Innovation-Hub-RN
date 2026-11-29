import { Row } from "@/src/core/roble/guard";
import { boolOf, dateOrNull, idOf, textOf, toFlutterIso } from "@/src/core/roble/rowFormat";
import { ProjectTask } from "../../domain/entities/ProjectTask";

// La tabla `tasks`, como la leen y la escriben `ProjectTask.fromJson` y
// `ProjectTask.toJsonNoId` de Flutter, mas las cuatro columnas del aviso de
// tarea asignada (docs/tablas-roble.md).
export const ProjectTaskMapper = {
  fromRow(row: Row): ProjectTask {
    return {
      id: idOf(row),
      projectId: textOf(row.project_id),
      title: textOf(row.title),
      assigneeName: textOf(row.assignee_name),
      assigneeId: textOf(row.assignee_id),
      authorId: textOf(row.author_id),
      authorName: textOf(row.author_name),
      createdAt: dateOrNull(row.created_at),
      done: boolOf(row.done),
    };
  },

  toNewRow(t: ProjectTask): Row {
    return {
      project_id: t.projectId,
      title: t.title,
      assignee_name: t.assigneeName,
      assignee_id: t.assigneeId,
      author_id: t.authorId,
      author_name: t.authorName,
      created_at: t.createdAt ? toFlutterIso(t.createdAt) : null,
      done: t.done,
    };
  },
};
