import { Row } from "@/src/core/roble/guard";
import { dateOrNull, idOf, textOf, toFlutterIso } from "@/src/core/roble/rowFormat";
import { ProjectImage } from "../../domain/entities/ProjectImage";

// La tabla local `project_images`.
export const ProjectImageMapper = {
  fromRow(row: Row): ProjectImage {
    return {
      id: idOf(row),
      projectId: textOf(row.project_id),
      updateId: textOf(row.update_id),
      updateTitle: textOf(row.update_title),
      uri: textOf(row.uri),
      createdAt: dateOrNull(row.created_at) ?? new Date(0),
    };
  },

  toNewRow(i: ProjectImage): Row {
    return {
      project_id: i.projectId,
      update_id: i.updateId,
      update_title: i.updateTitle,
      uri: i.uri,
      created_at: toFlutterIso(i.createdAt),
    };
  },
};
