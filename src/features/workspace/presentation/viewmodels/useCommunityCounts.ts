import { useEffect, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { isPending } from "@/src/features/application/domain/entities/Application";
import { ApplicationRepository } from "@/src/features/application/domain/repositories/ApplicationRepository";
import { ShowcaseRepository } from "@/src/features/showcase/domain/repositories/ShowcaseRepository";
import { TeamMember } from "./TeamMember";

// Las cifras de «Comunidad» en el Resumen: cuantos comentarios y cuantas
// solicitudes pendientes. `members` es la lista del espacio de trabajo: cada
// recarga trae una nueva y las cifras se vuelven a pedir.
export function useCommunityCounts(projectId: string, members: TeamMember[]) {
  const applicationRepository = useInject<ApplicationRepository>(TOKENS.ApplicationRepo);
  const showcaseRepository = useInject<ShowcaseRepository>(TOKENS.ShowcaseRepo);
  const [counts, setCounts] = useState<{ comments: number | null; pending: number | null }>({ comments: null, pending: null });

  useEffect(() => {
    let active = true;
    // Cada una por su lado: si una falla, la otra se muestra igual.
    const put = (patch: Partial<typeof counts>) => {
      if (active) setCounts((prev) => ({ ...prev, ...patch }));
    };
    showcaseRepository.getComments(projectId).then((c) => put({ comments: c.length }), () => undefined);
    applicationRepository
      .getApplicationsFor(projectId)
      .then((a) => put({ pending: a.filter(isPending).length }), () => undefined);
    return () => {
      active = false;
    };
  }, [applicationRepository, showcaseRepository, projectId, members]);

  return counts;
}
