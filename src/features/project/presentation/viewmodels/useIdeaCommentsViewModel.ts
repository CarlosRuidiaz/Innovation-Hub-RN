import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { Project } from "@/src/features/project/domain/entities/Project";
import { isReply, newProjectComment, ProjectComment } from "@/src/features/showcase/domain/entities/ProjectComment";
import { ShowcaseRepository } from "@/src/features/showcase/domain/repositories/ShowcaseRepository";
import { useTeamAccess } from "@/src/features/workspace/presentation/viewmodels/useTeamAccess";

// «Comentar la idea»: los comentarios publicos de un proyecto. Los lee y los
// escribe cualquiera con sesion. Son los mismos de «Comentarios de mi
// proyecto» del workspace (la tabla `comments` solo distingue por proyecto):
// alli el equipo los responde.
export function useIdeaCommentsViewModel(project: Project) {
  const repository = useInject<ShowcaseRepository>(TOKENS.ShowcaseRepo);
  // Del equipo: su comentario lleva la marca y puede responder.
  const { access, profile } = useTeamAccess(project);
  const [comments, setComments] = useState<ProjectComment[] | null>(null);
  const [failed, setFailed] = useState(false);
  const sending = useRef(false);
  const projectId = project.id ?? "";

  const reload = useCallback(
    () =>
      repository.getComments(projectId).then(
        (found) => {
          setComments(found);
          setFailed(false);
        },
        () => setFailed(true),
      ),
    [repository, projectId],
  );

  useEffect(() => {
    reload();
  }, [reload]);

  // Los mas nuevos arriba; las respuestas, en orden debajo del suyo.
  const rootComments = useMemo(
    () => (comments ?? []).filter((c) => !isReply(c)).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
    [comments],
  );

  const repliesFor = useCallback(
    (parentId: string | null) =>
      (comments ?? [])
        .filter((c) => isReply(c) && c.parentId === parentId)
        .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()),
    [comments],
  );

  const add = useCallback(
    async (text: string): Promise<boolean> => {
      const trimmed = text.trim();
      if (trimmed.length === 0 || profile?.id == null || sending.current) return false;
      sending.current = true;
      try {
        await repository.addComment(
          newProjectComment({
            projectId,
            authorId: profile.id,
            authorName: profile.fullName || "Estudiante",
            text: trimmed,
            isTeam: access === "allowed",
          }),
        );
      } catch {
        return false;
      } finally {
        sending.current = false;
      }
      await reload();
      return true;
    },
    [repository, projectId, profile, access, reload],
  );

  return {
    isLoading: comments == null && !failed,
    failed: failed && comments == null,
    canWrite: profile?.id != null,
    canReply: access === "allowed",
    rootComments,
    repliesFor,
    add,
    reload,
  };
}
