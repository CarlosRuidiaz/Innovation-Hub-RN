import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { Project } from "@/src/features/project/domain/entities/Project";
import { isReply, newProjectComment, ProjectComment } from "@/src/features/showcase/domain/entities/ProjectComment";
import { ShowcaseRepository } from "@/src/features/showcase/domain/repositories/ShowcaseRepository";
import { useTeamAccess } from "./useTeamAccess";

// Los comentarios que la comunidad le deja al proyecto, vistos por el equipo.
// Son los mismos de la vitrina: solo el equipo responde, con un solo nivel.
export function useProjectCommentsViewModel(project: Project) {
  const repository = useInject<ShowcaseRepository>(TOKENS.ShowcaseRepo);
  const { access, profile, retry } = useTeamAccess(project);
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
    if (access === "allowed") reload();
  }, [access, reload]);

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
    async (text: string, parentId: string | null = null): Promise<boolean> => {
      const trimmed = text.trim();
      if (trimmed.length === 0 || access !== "allowed" || sending.current) return false;
      sending.current = true;
      try {
        await repository.addComment(
          newProjectComment({
            projectId,
            authorId: profile?.id ?? "",
            authorName: profile?.fullName || "Estudiante",
            text: trimmed,
            parentId,
            isTeam: true,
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
    [access, repository, projectId, profile, reload],
  );

  return { access, isLoading: comments == null && !failed, failed, rootComments, repliesFor, add, reload, retry };
}
