import { Row } from "@/src/core/roble/guard";
import { textOf } from "@/src/core/roble/rowFormat";
import { Project } from "../../domain/entities/Project";
import { ProjectLeader, UNKNOWN_LEADER } from "../../domain/entities/ProjectLeader";
import { LeaderRepository } from "../../domain/repositories/LeaderRepository";
import { LeaderDataSource } from "../datasources/LeaderDataSource";

// Una lectura que falla (la tabla no existe, no hay red) es una sin filas.
const orEmpty = (read: Promise<Row[]>) => read.catch((): Row[] => []);

export class LeaderRepositoryImpl implements LeaderRepository {
  constructor(private readonly source: LeaderDataSource) {}

  // Primero `project_leaders`. Si el lider aun no ha abierto la app con esta
  // version, su nombre puede estar en lo que ya escribio: una postulacion a
  // otro proyecto, un avance, un mensaje del chat o un comentario.
  async getLeader(project: Project): Promise<ProjectLeader | null> {
    const { id, leaderId } = project;
    if (id == null || leaderId.length === 0) return null;

    const saved = leaderOf(
      await orEmpty(this.source.readLeaders({ project_id: id, leader_id: leaderId })),
      leaderId,
      "leader_name",
      "leader_program",
    );
    if (saved) return saved;

    const applied = leaderOf(
      await orEmpty(this.source.readApplications({ applicant_id: leaderId })),
      leaderId,
      "applicant_name",
      "applicant_program",
    );
    if (applied) return applied;

    const written = await Promise.all([
      orEmpty(this.source.readUpdates({ project_id: id, author_id: leaderId })),
      orEmpty(this.source.readMessages({ project_id: id, author_id: leaderId })),
      orEmpty(this.source.readComments({ author_id: leaderId })),
    ]);
    return leaderOf(written.flat(), leaderId, "author_name");
  }

  async saveLeader(leaderId: string, projectIds: string[], leader: ProjectLeader) {
    const name = leader.name.trim();
    if (projectIds.length === 0 || name.length === 0) return;
    try {
      const rows = await this.source.readLeaders({ leader_id: leaderId });
      const known = new Set(rows.filter((r) => isOwn(r, leaderId)).map((r) => textOf(r.project_id)));
      for (const projectId of projectIds.filter((p) => !known.has(p))) {
        await this.source.createLeader({
          project_id: projectId,
          leader_id: leaderId,
          leader_name: name,
          leader_program: leader.academicProgram,
        });
      }
    } catch {
      // Sin la tabla o sin red se intenta la proxima vez que se abra la app.
    }
  }
}

// Nadie mas puede ponerle nombre al lider: `_owner` lo llena Roble.
const isOwn = (row: Row, leaderId: string) => row._owner == null || textOf(row._owner) === leaderId;

function leaderOf(rows: Row[], leaderId: string, nameColumn: string, programColumn?: string): ProjectLeader | null {
  for (const row of rows) {
    const name = textOf(row[nameColumn]).trim();
    if (!isOwn(row, leaderId) || name.length === 0 || name === UNKNOWN_LEADER) continue;
    return { name, academicProgram: programColumn ? textOf(row[programColumn]) : "" };
  }
  return null;
}
