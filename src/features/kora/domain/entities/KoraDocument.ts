import { Project } from "@/src/features/project/domain/entities/Project";

export type KoraDocumentKind = "touch" | "pen" | "pdf";

// Un documento guardado: lo que se ve en la lista es su direccion.
export type KoraDocument = {
  id: string;
  kind: KoraDocumentKind;
  link: string;
  // De que es: el prototipo o el proyecto al que pertenece.
  title: string;
  description: string;
  // Clave de `innovationTypes`: le da el icono a la portada.
  innovationType: string | null;
};

// Los documentos de un proyecto: el del Kora Pen y el del Kora Touch, en el
// orden de Figma.
export function documentsOfProject(project: Project): KoraDocument[] {
  const id = project.id ?? "";
  const common = { title: project.title, description: project.description, innovationType: project.innovationType };
  return [
    { id: `pen-${id}`, kind: "pen", link: `korapen.doc/proyecto/${id}`, ...common },
    { id: `touch-${id}`, kind: "touch", link: `koratouch.doc/proyecto/${id}`, ...common },
  ];
}

const NAMES: Record<KoraDocumentKind, string> = { touch: "Documento Kora Touch", pen: "Documento Kora Pen", pdf: "Documento PDF" };

export const documentName = (d: KoraDocument) => NAMES[d.kind];

// Las notas del Kora Pen no se proyectan: se importan en el tablero del equipo.
export const canProject = (d: KoraDocument) => d.kind !== "pen";
