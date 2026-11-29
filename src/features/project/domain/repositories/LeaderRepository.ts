import { Project } from "../entities/Project";
import { ProjectLeader } from "../entities/ProjectLeader";

export interface LeaderRepository {
  // `null` si todavia no se sabe. Nunca falla: es un dato de apoyo y la
  // pantalla se ve igual sin el.
  getLeader(project: Project): Promise<ProjectLeader | null>;

  // Deja a la vista del equipo el nombre de quien tiene la sesion en los
  // proyectos que lidera. Los que ya lo tienen no se tocan.
  saveLeader(leaderId: string, projectIds: string[], leader: ProjectLeader): Promise<void>;
}
