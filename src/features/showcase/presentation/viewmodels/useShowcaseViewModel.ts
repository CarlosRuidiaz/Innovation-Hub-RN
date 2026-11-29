import { useCallback, useRef, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { Project } from "@/src/features/project/domain/entities/Project";
import { ProjectRepository } from "@/src/features/project/domain/repositories/ProjectRepository";
import { summarizeFeedback } from "../../domain/entities/FeedbackSummary";
import { latestPrototypeOf, Prototype } from "../../domain/entities/Prototype";
import { ShowcaseRepository } from "../../domain/repositories/ShowcaseRepository";

// Lo que la tarjeta de un prototipo muestra de sus comentarios y su
// retroalimentacion. En KORA la tarjeta dice «12 comentarios · 38 reacciones»:
// las reacciones son las retroalimentaciones que dejo la comunidad.
export type PrototypeStats = {
  commentCount: number;
  overallAverage: number;
  feedbackCount: number;
};

// Una fila de la vitrina: el proyecto y, si lo publicaron, su prototipo mas
// reciente.
export type ShowcaseEntry = {
  project: Project;
  prototype: Prototype | null;
};

export const SHOWCASE_ERROR = "No se pudieron cargar los prototipos.";

// Entran a la vitrina los proyectos en etapa Prototype, como en Flutter, y los
// que publicaron un prototipo aunque ya esten en otra etapa: publicarlo es
// ponerlo frente a la comunidad.
export function showcaseEntriesOf(projects: Project[], prototypes: Prototype[]): ShowcaseEntry[] {
  return projects
    .map((project) => ({ project, prototype: project.id ? latestPrototypeOf(prototypes, project.id) : null }))
    .filter(({ project, prototype }) => project.stage === "prototype" || prototype != null);
}

// La vitrina: los prototipos y sus cifras. La pantalla llama a `load` al
// entrar, al volver del detalle (ahi pudieron cambiar las cifras), al deslizar
// y con «Reintentar» o «Actualizar».
export function useShowcaseViewModel() {
  const projectRepository = useInject<ProjectRepository>(TOKENS.ProjectRepo);
  const showcaseRepository = useInject<ShowcaseRepository>(TOKENS.ShowcaseRepo);

  const [entries, setEntries] = useState<ShowcaseEntry[]>([]);
  const [stats, setStats] = useState<Record<string, PrototypeStats>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  // Solo vale la ultima carga: una respuesta vieja no pisa una nueva.
  const requestRef = useRef(0);

  const loadStatsFor = useCallback(
    async (projectId: string, request: number) => {
      try {
        const comments = await showcaseRepository.getComments(projectId);
        const feedback = await showcaseRepository.getFeedback(projectId);
        const summary = summarizeFeedback(feedback);
        if (request !== requestRef.current) return;
        setStats((prev) => ({
          ...prev,
          [projectId]: {
            commentCount: comments.length,
            overallAverage: summary.overallAverage,
            feedbackCount: summary.totalCount,
          },
        }));
      } catch {
        // Como en Flutter: sin cifras, la tarjeta muestra 0.
      }
    },
    [showcaseRepository],
  );

  const load = useCallback(async () => {
    const request = ++requestRef.current;
    // El cargando solo se ve con la lista vacia; si ya hay prototipos, se
    // quedan a la vista mientras se releen.
    setIsLoading(true);
    setError("");
    try {
      const all = await projectRepository.getProjects();
      // Sin prototipos publicados la vitrina sigue sirviendo: muestra los
      // proyectos en etapa Prototype.
      const prototypes = await showcaseRepository.getPrototypes().catch(() => [] as Prototype[]);
      if (request !== requestRef.current) return;
      const found = showcaseEntriesOf(all, prototypes);
      setEntries(found);
      for (const { project } of found) {
        if (project.id) loadStatsFor(project.id, request);
      }
    } catch {
      if (request === requestRef.current) setError(SHOWCASE_ERROR);
    } finally {
      if (request === requestRef.current) setIsLoading(false);
    }
  }, [projectRepository, showcaseRepository, loadStatsFor]);

  const statsFor = useCallback(
    (projectId: string | null): PrototypeStats =>
      (projectId ? stats[projectId] : undefined) ?? { commentCount: 0, overallAverage: 0, feedbackCount: 0 },
    [stats],
  );

  return {
    entries,
    // Los proyectos de la vitrina, en el mismo orden que `entries`.
    prototypes: entries.map((e) => e.project),
    statsFor,
    isLoading: isLoading && entries.length === 0,
    error,
    load,
  };
}
