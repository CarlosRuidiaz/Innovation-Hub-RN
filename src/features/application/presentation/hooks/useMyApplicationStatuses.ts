import { useCallback, useRef, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { useSession } from "@/src/features/auth/presentation/context/SessionContext";
import { ApplicationStatus } from "../../domain/entities/Application";
import { ApplicationRepository } from "../../domain/repositories/ApplicationRepository";

// Lo que la cartelera muestra en cada tarjeta (KORA): «Ya te postulaste · En
// revisión», «Postulación no aceptada» o que ya eres del equipo. Una
// postulación cancelada o de la que saliste ya no cuenta.
export type CardApplicationStatus = Extract<ApplicationStatus, "pending" | "accepted" | "rejected">;

const SHOWN: readonly ApplicationStatus[] = ["pending", "accepted", "rejected"];

// El estado de la postulación del estudiante de la sesión en cada proyecto,
// por `projectId`, para las tarjetas del inicio. Si hay varias en el mismo
// proyecto (se postuló, lo rechazaron y volvió a postularse) gana la última.
//
// No carga solo: quien lo usa llama a `reload` al ganar el foco (la cartelera
// lo hace con `useFocusEffect`), que es también cuando hay que refrescar.
export function useMyApplicationStatuses(): {
  statuses: Record<string, CardApplicationStatus>;
  reload: () => Promise<void>;
} {
  const repository = useInject<ApplicationRepository>(TOKENS.ApplicationRepo);
  const { user } = useSession();
  const userId = user?.userId ?? null;
  const [statuses, setStatuses] = useState<Record<string, CardApplicationStatus>>({});
  const requestRef = useRef(0);

  const load = useCallback(async () => {
    const request = ++requestRef.current;
    if (!userId) {
      setStatuses({});
      return;
    }
    let next: Record<string, CardApplicationStatus> = {};
    try {
      const apps = await repository.getMyApplications(userId);
      next = Object.fromEntries(
        apps.filter((a) => SHOWN.includes(a.status)).map((a) => [a.projectId, a.status as CardApplicationStatus]),
      );
    } catch {
      // Sin postulaciones, las tarjetas se ven sin estado: no es un error que
      // merezca aviso en el inicio.
    }
    if (request === requestRef.current) setStatuses(next);
  }, [repository, userId]);

  return { statuses, reload: load };
}
