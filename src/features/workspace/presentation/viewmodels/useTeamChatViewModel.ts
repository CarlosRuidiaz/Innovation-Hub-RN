import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useRef, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { Project } from "@/src/features/project/domain/entities/Project";
import { newTeamMessage, TeamMessage } from "../../domain/entities/TeamMessage";
import { TeamChatRepository } from "../../domain/repositories/TeamChatRepository";
import { failureMessage } from "../failureMessage";
import { useTeamAccess } from "./useTeamAccess";

const POLL_MS = 5000;

// El chat del equipo: solo lo leen y escriben el lider y los miembros.
export function useTeamChatViewModel(project: Project) {
  const repository = useInject<TeamChatRepository>(TOKENS.TeamChatRepo);
  const { access, members, profile, retry } = useTeamAccess(project);
  const [messages, setMessages] = useState<TeamMessage[]>([]);
  // El motivo del ultimo fallo al leer, o nada.
  const [error, setError] = useState<string | null>(null);
  const sending = useRef(false);

  const projectId = project.id ?? "";
  const myId = profile?.id ?? "";

  const reload = useCallback(
    () =>
      repository.getMessages(projectId).then(
        (found) => {
          // Sin novedades se deja la misma lista, para no mover la pantalla.
          setMessages((prev) =>
            prev.length === found.length && prev.at(-1)?.id === found.at(-1)?.id ? prev : found,
          );
          setError(null);
        },
        (e) => setError(failureMessage(e)),
      ),
    [repository, projectId],
  );

  // Mientras la pantalla esta a la vista se vuelven a pedir cada pocos
  // segundos: Roble no avisa de los cambios en sus tablas.
  useFocusEffect(
    useCallback(() => {
      if (access !== "allowed") return;
      reload();
      const timer = setInterval(reload, POLL_MS);
      return () => clearInterval(timer);
    }, [access, reload]),
  );

  // Devuelve verdadero si se envio; si falla, la excepcion llega a la pantalla.
  // Un segundo toque no lo envia dos veces.
  const send = useCallback(
    async (text: string): Promise<boolean> => {
      const trimmed = text.trim();
      if (trimmed.length === 0 || access !== "allowed" || sending.current) return false;
      sending.current = true;
      try {
        await repository.sendMessage(
          newTeamMessage({ projectId, authorId: myId, authorName: profile?.fullName ?? "", text: trimmed }),
        );
      } finally {
        sending.current = false;
      }
      await reload();
      return true;
    },
    [access, repository, projectId, myId, profile, reload],
  );

  return { access, members, myId, messages, error, send, reload, retry };
}
