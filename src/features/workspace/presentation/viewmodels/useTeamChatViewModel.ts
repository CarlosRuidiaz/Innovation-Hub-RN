import { useCallback, useEffect, useRef, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { Project } from "@/src/features/project/domain/entities/Project";
import { newTeamMessage, TeamMessage } from "../../domain/entities/TeamMessage";
import { TeamChatRepository } from "../../domain/repositories/TeamChatRepository";
import { useTeamAccess } from "./useTeamAccess";

// El chat del equipo: solo lo leen y escriben el lider y los miembros.
export function useTeamChatViewModel(project: Project) {
  const repository = useInject<TeamChatRepository>(TOKENS.TeamChatRepo);
  const { access, members, profile, retry } = useTeamAccess(project);
  const [messages, setMessages] = useState<TeamMessage[]>([]);
  const [failed, setFailed] = useState(false);
  const sending = useRef(false);

  const projectId = project.id ?? "";
  const myId = profile?.id ?? "";

  const reload = useCallback(
    () =>
      repository.getMessages(projectId).then(
        (found) => {
          setMessages(found);
          setFailed(false);
        },
        () => setFailed(true),
      ),
    [repository, projectId],
  );

  useEffect(() => {
    if (access === "allowed") reload();
  }, [access, reload]);

  // Devuelve verdadero si se envio. Un segundo toque no lo envia dos veces.
  const send = useCallback(
    async (text: string): Promise<boolean> => {
      const trimmed = text.trim();
      if (trimmed.length === 0 || access !== "allowed" || sending.current) return false;
      sending.current = true;
      try {
        await repository.sendMessage(
          newTeamMessage({ projectId, authorId: myId, authorName: profile?.fullName ?? "", text: trimmed }),
        );
      } catch {
        return false;
      } finally {
        sending.current = false;
      }
      await reload();
      return true;
    },
    [access, repository, projectId, myId, profile, reload],
  );

  return { access, members, myId, messages, failed, send, reload, retry };
}
