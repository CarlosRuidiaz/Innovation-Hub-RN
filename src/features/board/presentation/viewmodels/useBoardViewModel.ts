import { useCallback, useEffect, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { Project } from "@/src/features/project/domain/entities/Project";
import { useTeamAccess } from "@/src/features/workspace/presentation/viewmodels/useTeamAccess";
import { BoardItem, BoardItemKind, canRemoveBoardItem, newBoardItem } from "../../domain/entities/BoardItem";
import { BoardRepository } from "../../domain/repositories/BoardRepository";

export type NewBoardContent = { kind: BoardItemKind; title: string; text?: string; uri?: string; durationSec?: number };

// El tablero de un proyecto. Lo guardado viene del repositorio; lo que se
// agrega queda como cambio pendiente hasta «Guardar cambios», y «Deshacer»
// quita el ultimo pendiente. Solo lo ve el equipo, como el chat.
export function useBoardViewModel(project: Project) {
  const repository = useInject<BoardRepository>(TOKENS.BoardRepo);
  const team = useTeamAccess(project);
  const projectId = project.id ?? "";

  const [saved, setSaved] = useState<BoardItem[]>([]);
  const [pending, setPending] = useState<BoardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const allowed = team.access === "allowed";

  useEffect(() => {
    if (!allowed) return;
    let active = true;
    repository.getItems(projectId).then(
      (items) => {
        if (!active) return;
        setSaved(items);
        setError(null);
        setLoading(false);
      },
      (e: unknown) => {
        if (!active) return;
        setError(e instanceof Error ? e.message : String(e));
        setLoading(false);
      },
    );
    return () => {
      active = false;
    };
  }, [repository, projectId, allowed, attempt]);

  const add = useCallback(
    (content: NewBoardContent) => {
      setPending((prev) => [
        ...prev,
        newBoardItem({ projectId, authorName: team.profile?.fullName ?? "", ...content }),
      ]);
    },
    [projectId, team.profile?.fullName],
  );

  const undo = useCallback(() => setPending((prev) => prev.slice(0, -1)), []);

  const save = useCallback(async () => {
    if (pending.length === 0 || saving) return 0;
    setSaving(true);
    try {
      // De a uno: lo guardado sale de los pendientes, y si algo falla a la mitad
      // reintentar no lo repite.
      for (const item of pending) {
        const stored = await repository.addItems([item]);
        setSaved((prev) => [...prev, ...stored]);
        setPending((prev) => prev.filter((p) => p !== item));
      }
      return pending.length;
    } finally {
      setSaving(false);
    }
  }, [pending, repository, saving]);

  const remove = useCallback(
    async (item: BoardItem) => {
      if (item.id == null) {
        setPending((prev) => prev.filter((p) => p !== item));
        return;
      }
      await repository.removeItem(item.id);
      setSaved((prev) => prev.filter((p) => p.id !== item.id));
    },
    [repository],
  );

  return {
    access: team.access,
    retryAccess: team.retry,
    members: team.members,
    items: [...saved, ...pending],
    pending,
    loading: allowed && loading,
    error,
    saving,
    add,
    undo,
    save,
    remove,
    canRemove: (item: BoardItem) => canRemoveBoardItem(item, team.profile?.id),
    reload: () => {
      setLoading(true);
      setAttempt((n) => n + 1);
    },
  };
}
