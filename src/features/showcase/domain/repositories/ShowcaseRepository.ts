import { ProjectComment } from "../entities/ProjectComment";
import { ProjectFeedback } from "../entities/ProjectFeedback";
import { Prototype } from "../entities/Prototype";

// `IShowcaseRepository` de Flutter: comentarios y retroalimentacion de los
// prototipos. T10 le suma los prototipos publicados.
export interface ShowcaseRepository {
  getComments(projectId: string): Promise<ProjectComment[]>;

  addComment(comment: ProjectComment): Promise<ProjectComment>;

  getFeedback(projectId: string): Promise<ProjectFeedback[]>;

  // Una por autor y proyecto: si ya hay una, la reemplaza.
  saveFeedback(feedback: ProjectFeedback): Promise<ProjectFeedback>;

  // Todos los prototipos publicados, de todos los proyectos.
  getPrototypes(): Promise<Prototype[]>;

  publishPrototype(prototype: Prototype): Promise<Prototype>;
}
