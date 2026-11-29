import { useCallback, useMemo, useRef, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { ApplicationRepository } from "@/src/features/application/domain/repositories/ApplicationRepository";
import { useSession } from "@/src/features/auth/presentation/context/SessionContext";
import { FollowRepository } from "@/src/features/follow/domain/repositories/FollowRepository";
import { ProjectRepository } from "@/src/features/project/domain/repositories/ProjectRepository";
import { ShowcaseRepository } from "@/src/features/showcase/domain/repositories/ShowcaseRepository";
import { WorkspaceRepository } from "@/src/features/workspace/domain/repositories/WorkspaceRepository";
import { AppNotification, buildNotifications, isUnread } from "../../domain/entities/AppNotification";
import { NotificationReadRepository } from "../../domain/repositories/NotificationReadRepository";

export const NOTIFICATIONS_ERROR = "No pudimos cargar tus notificaciones";

const unique = (ids: (string | null)[]) => [...new Set(ids.filter((id): id is string => id != null))];

// La pestaña Notificaciones (T13): junta lo que dicen los demas repositorios y
// lo convierte en avisos con `buildNotifications`; aparte, hasta cuando leyo el
// usuario (`notification_reads` en Roble).
export function useNotificationsViewModel() {
  const projects = useInject<ProjectRepository>(TOKENS.ProjectRepo);
  const applications = useInject<ApplicationRepository>(TOKENS.ApplicationRepo);
  const showcase = useInject<ShowcaseRepository>(TOKENS.ShowcaseRepo);
  const workspace = useInject<WorkspaceRepository>(TOKENS.WorkspaceRepo);
  const follows = useInject<FollowRepository>(TOKENS.FollowRepo);
  const reads = useInject<NotificationReadRepository>(TOKENS.NotificationReadRepo);
  const { currentUser } = useSession();

  const [items, setItems] = useState<AppNotification[]>([]);
  const [lastReadAt, setLastReadAt] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  // Solo vale la ultima carga.
  const requestRef = useRef(0);

  const load = useCallback(async () => {
    const request = ++requestRef.current;
    const userId = currentUser()?.userId;
    if (userId == null) {
      setItems([]);
      setIsLoading(false);
      return;
    }
    setError("");
    try {
      const [all, myApplications, myFollows, readAt] = await Promise.all([
        projects.getProjects(),
        applications.getMyApplications(userId),
        follows.getFollowsByUser(userId),
        // Sin la fecha de lectura, todo cuenta como nuevo; no es un error.
        reads.getLastReadAt(userId).catch(() => null),
      ]);
      const led = unique(all.filter((p) => p.leaderId === userId).map((p) => p.id));
      const member = unique(myApplications.filter((a) => a.status === "accepted").map((a) => a.projectId));
      const followed = unique(myFollows.filter((f) => f.active).map((f) => f.projectId));
      const withComments = unique([...led, ...member, ...followed]);

      const [toMine, comments, updates, feedback, tasks] = await Promise.all([
        Promise.all(led.map((id) => applications.getApplicationsFor(id))),
        Promise.all(withComments.map((id) => showcase.getComments(id).catch(() => []))),
        Promise.all(followed.map((id) => workspace.getUpdates(id).catch(() => []))),
        Promise.all(led.map((id) => showcase.getFeedback(id).catch(() => []))),
        Promise.all(unique([...led, ...member]).map((id) => workspace.getTasks(id).catch(() => []))),
      ]);
      if (request !== requestRef.current) return;
      setItems(
        buildNotifications({
          userId,
          projects: all,
          myApplications,
          applicationsToMine: toMine.flat(),
          comments: comments.flat(),
          followedUpdates: updates.flat(),
          feedbackOnMine: feedback.flat(),
          teamTasks: tasks.flat(),
        }),
      );
      setLastReadAt(readAt);
    } catch {
      if (request === requestRef.current) setError(NOTIFICATIONS_ERROR);
    } finally {
      if (request === requestRef.current) setIsLoading(false);
    }
  }, [currentUser, projects, applications, follows, reads, showcase, workspace]);

  // Se ve al instante; si Roble no lo guarda, la proxima carga lo corrige.
  const markAllRead = useCallback(async () => {
    const userId = currentUser()?.userId;
    if (userId == null) return;
    const now = new Date();
    setLastReadAt(now);
    try {
      await reads.markAllRead(userId, now);
    } catch {
      // Se queda marcado en pantalla; al volver a cargar se ve lo que guardo Roble.
    }
  }, [currentUser, reads]);

  const unreadCount = useMemo(() => items.filter((n) => isUnread(n, lastReadAt)).length, [items, lastReadAt]);

  return {
    items,
    isUnread: (n: AppNotification) => isUnread(n, lastReadAt),
    unreadCount,
    isLoading: isLoading && items.length === 0,
    error,
    load,
    markAllRead,
  };
}
