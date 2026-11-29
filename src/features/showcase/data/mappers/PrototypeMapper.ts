import { Row } from "@/src/core/roble/guard";
import { dateOrNull, emptyToNull, idOf, listOf, textOf, toFlutterIso } from "@/src/core/roble/rowFormat";
import { FEEDBACK_CRITERIA, FeedbackCriterion, Prototype } from "../../domain/entities/Prototype";

const isCriterion = (value: string): value is FeedbackCriterion =>
  (FEEDBACK_CRITERIA as readonly string[]).includes(value);

// Las filas de un prototipo publicado, escritas como las demas tablas de la
// app: listas como texto JSON y fechas en hora local sin zona. Es la tabla
// `prototypes` de Roble (T10). Las capturas viajan como direcciones: Roble no
// recibe archivos.
export const PrototypeMapper = {
  fromRow(row: Row): Prototype {
    return {
      id: idOf(row),
      projectId: textOf(row.project_id),
      authorId: textOf(row.author_id),
      name: textOf(row.name),
      description: textOf(row.description),
      imageUris: listOf(row.image_uris),
      link: emptyToNull(row.link),
      // Un criterio que no se conoce se ignora.
      feedbackWanted: listOf(row.feedback_wanted).filter(isCriterion),
      details: {
        size: emptyToNull(row.size),
        colors: listOf(row.colors),
        materials: emptyToNull(row.materials),
        features: emptyToNull(row.features),
        fileName: emptyToNull(row.file_name),
      },
      createdAt: dateOrNull(row.created_at) ?? new Date(),
    };
  },

  toNewRow(p: Prototype): Row {
    return {
      project_id: p.projectId,
      author_id: p.authorId,
      name: p.name,
      description: p.description,
      image_uris: JSON.stringify(p.imageUris),
      link: p.link ?? "",
      feedback_wanted: JSON.stringify(p.feedbackWanted),
      size: p.details.size ?? "",
      colors: JSON.stringify(p.details.colors),
      materials: p.details.materials ?? "",
      features: p.details.features ?? "",
      file_name: p.details.fileName ?? "",
      created_at: toFlutterIso(p.createdAt),
    };
  },
};
