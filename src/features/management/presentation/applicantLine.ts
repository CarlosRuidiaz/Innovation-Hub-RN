import { Application } from "@/src/features/application/domain/entities/Application";

// «Diseño Industrial · 7.º semestre». Solo un estudiante tiene semestre: los
// demas roles del registro (docente, trabajador…) lo guardan en 0.
export const applicantLine = (a: Application) =>
  a.applicantSemester > 0 ? `${a.applicantProgram} · ${a.applicantSemester}.º semestre` : a.applicantProgram;

export const joinedLine = (a: Application) =>
  a.applicantSemester > 0 ? `Estudiante de ${a.applicantProgram}` : a.applicantProgram;
