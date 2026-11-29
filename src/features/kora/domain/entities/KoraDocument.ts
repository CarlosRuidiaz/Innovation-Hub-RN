import { Project } from "@/src/features/project/domain/entities/Project";

// Un documento que se puede proyectar con un Kora Touch.
export type KoraDocument = {
  id: string;
  title: string;
  description: string;
  // La direccion que se ve en la tarjeta del documento.
  link: string;
  // Clave de `innovationTypes`: le da el icono a la portada.
  innovationType: string | null;
};

// El documento de un proyecto, el que se proyecta desde el espacio de trabajo.
export const documentOfProject = (project: Project): KoraDocument => ({
  id: `project-${project.id ?? ""}`,
  title: project.title,
  description: project.description,
  link: `koratouch.doc/proyecto/${project.id ?? ""}`,
  innovationType: project.innovationType,
});
