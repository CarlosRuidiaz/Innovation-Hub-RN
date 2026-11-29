import { canonicalSkills } from "@/src/core/catalogs";
import { Row } from "@/src/core/roble/guard";
import { dateOrNull, idOf, intOf, listOf, textOf, toFlutterIso } from "@/src/core/roble/rowFormat";
import { Application, applicationStatusFromName } from "../../domain/entities/Application";

// La tabla `applications`, como la leen y la escriben `Application.fromJson` y
// `Application.toJsonNoId` de Flutter.
export const ApplicationMapper = {
  // `message` no esta en la fila: sale de `application_messages` y el
  // repositorio lo junta.
  fromRow(row: Row, message: string | null = null): Application {
    return {
      id: idOf(row),
      projectId: textOf(row.project_id),
      applicantId: textOf(row.applicant_id),
      applicantName: textOf(row.applicant_name),
      applicantProgram: textOf(row.applicant_program),
      applicantSemester: intOf(row.applicant_semester),
      skillsOffered: canonicalSkills(listOf(row.skills_offered)),
      status: applicationStatusFromName(row.status),
      message,
      createdAt: dateOrNull(row.created_at),
      decidedAt: dateOrNull(row.decided_at),
    };
  },

  // Lo que se le manda a Roble al postularse. `skills_offered` va como texto
  // JSON por lo mismo que en `projects`. Sin `message`: va en su propia tabla.
  toNewRow(a: Application): Row {
    return {
      project_id: a.projectId,
      applicant_id: a.applicantId,
      applicant_name: a.applicantName,
      applicant_program: a.applicantProgram,
      applicant_semester: a.applicantSemester,
      skills_offered: JSON.stringify(a.skillsOffered),
      status: a.status,
      // T13: la fecha de la postulacion, para «hace 2 horas» en notificaciones.
      created_at: toFlutterIso(a.createdAt ?? new Date()),
    };
  },
};
