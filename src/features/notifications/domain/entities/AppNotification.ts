import { Application } from "@/src/features/application/domain/entities/Application";
import { Project } from "@/src/features/project/domain/entities/Project";
import { ProjectComment } from "@/src/features/showcase/domain/entities/ProjectComment";
import { ProjectFeedback } from "@/src/features/showcase/domain/entities/ProjectFeedback";
import { ProgressUpdate } from "@/src/features/workspace/domain/entities/ProgressUpdate";
import { ProjectTask } from "@/src/features/workspace/domain/entities/ProjectTask";

// Los avisos de la pestaña Notificaciones (T13, Figma «Notificaciones»). No
// tienen tabla propia: se calculan de lo que ya guarda la app.
export type NotificationKind =
  // Al estudiante: decidieron su postulacion.
  | "accepted"
  | "rejected"
  // Al lider: alguien se postulo a su proyecto.
  | "newApplicant"
  // Al lider: comentaron su proyecto.
  | "comment"
  // A quien comento: le respondieron.
  | "reply"
  // A quien sigue un proyecto: publico un avance.
  | "update"
  // Al lider: alguien salio del equipo.
  | "left"
  // Al lider: calificaron el prototipo de su proyecto.
  | "feedback"
  // A un integrante: otro del equipo le asigno una tarea.
  | "task";

export type AppNotification = {
  // Unico y estable: el tipo y el id de lo que lo origina.
  id: string;
  kind: NotificationKind;
  project: Project;
  // Quien hizo la accion («Daniela Cárdenas»), si aplica.
  actorName: string | null;
  // `null` cuando el dato no tiene fecha (postulaciones de antes de T13).
  at: Date | null;
  // Lo que hace falta nombrar, si aplica: el titulo de la tarea asignada.
  detail?: string | null;
};

// Todo lo que hace falta para calcular los avisos de `userId`.
export type NotificationSources = {
  userId: string;
  projects: Project[];
  // Las postulaciones de `userId`.
  myApplications: Application[];
  // Las postulaciones a los proyectos que lidera `userId`.
  applicationsToMine: Application[];
  // Los comentarios de los proyectos donde `userId` puede tener avisos.
  comments: ProjectComment[];
  // Los avances de los proyectos que sigue `userId`.
  followedUpdates: ProgressUpdate[];
  // Las calificaciones de los prototipos de los proyectos que lidera `userId`.
  feedbackOnMine?: ProjectFeedback[];
  // Las tareas de los proyectos donde `userId` es del equipo.
  teamTasks?: ProjectTask[];
};

// Los avisos, del mas nuevo al mas viejo; los que no tienen fecha, al final.
// Nunca avisa de lo que hizo el mismo usuario.
export function buildNotifications(src: NotificationSources): AppNotification[] {
  const byId = new Map(src.projects.filter((p) => p.id != null).map((p) => [p.id as string, p]));
  const out: AppNotification[] = [];
  const push = (n: Omit<AppNotification, "project"> & { projectId: string }) => {
    const project = byId.get(n.projectId);
    if (project == null) return;
    out.push({ id: n.id, kind: n.kind, project, actorName: n.actorName, at: n.at, detail: n.detail ?? null });
  };

  for (const a of src.myApplications) {
    if (a.id == null || (a.status !== "accepted" && a.status !== "rejected")) continue;
    push({ id: `${a.status}:${a.id}`, kind: a.status, projectId: a.projectId, actorName: null, at: a.decidedAt });
  }

  const mine = new Set(src.projects.filter((p) => p.leaderId === src.userId && p.id != null).map((p) => p.id as string));
  for (const a of src.applicationsToMine) {
    if (a.id == null || !mine.has(a.projectId) || a.applicantId === src.userId) continue;
    if (a.status === "pending") {
      push({ id: `newApplicant:${a.id}`, kind: "newApplicant", projectId: a.projectId, actorName: a.applicantName, at: a.createdAt });
    } else if (a.status === "left") {
      push({ id: `left:${a.id}`, kind: "left", projectId: a.projectId, actorName: a.applicantName, at: a.decidedAt });
    }
  }

  for (const f of src.feedbackOnMine ?? []) {
    if (f.id == null || f.authorId === src.userId || !mine.has(f.projectId)) continue;
    push({ id: `feedback:${f.id}`, kind: "feedback", projectId: f.projectId, actorName: f.authorName, at: f.createdAt });
  }

  const myCommentIds = new Set(src.comments.filter((c) => c.authorId === src.userId && c.id != null).map((c) => c.id as string));
  for (const c of src.comments) {
    if (c.id == null || c.authorId === src.userId) continue;
    if (c.parentId != null && myCommentIds.has(c.parentId)) {
      push({ id: `reply:${c.id}`, kind: "reply", projectId: c.projectId, actorName: c.authorName, at: c.createdAt });
    } else if (c.parentId == null && mine.has(c.projectId)) {
      push({ id: `comment:${c.id}`, kind: "comment", projectId: c.projectId, actorName: c.authorName, at: c.createdAt });
    }
  }

  for (const u of src.followedUpdates) {
    if (u.id == null || u.authorId === src.userId) continue;
    push({ id: `update:${u.id}`, kind: "update", projectId: u.projectId, actorName: u.authorName, at: u.createdAt });
  }

  // Las tareas de antes no dicen a quien se asignaron: no avisan.
  for (const t of src.teamTasks ?? []) {
    if (t.id == null || t.assigneeId !== src.userId || t.authorId === src.userId) continue;
    push({ id: `task:${t.id}`, kind: "task", projectId: t.projectId, actorName: t.authorName || null, at: t.createdAt, detail: t.title || null });
  }

  return out.sort((a, b) => (b.at?.getTime() ?? -Infinity) - (a.at?.getTime() ?? -Infinity));
}

// No leido: posterior a la ultima vez que se marco todo como leido. Los avisos
// sin fecha cuentan como leidos: no se sabe si son nuevos.
export function isUnread(n: AppNotification, lastReadAt: Date | null): boolean {
  if (n.at == null) return false;
  return lastReadAt == null || n.at.getTime() > lastReadAt.getTime();
}
