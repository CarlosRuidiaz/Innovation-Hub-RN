import { useEffect, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { Prototype } from "@/src/features/showcase/domain/entities/Prototype";
import { ShowcaseRepository } from "@/src/features/showcase/domain/repositories/ShowcaseRepository";

// Los prototipos que un proyecto publico en la vitrina (T10), del mas nuevo al
// mas viejo, para la seccion de solo lectura «Prototipos publicados» del
// detalle. Si falla la lectura, la seccion no se muestra.
export function usePublishedPrototypes(projectId: string | null): Prototype[] {
  const repository = useInject<ShowcaseRepository>(TOKENS.ShowcaseRepo);
  const [prototypes, setPrototypes] = useState<Prototype[]>([]);

  useEffect(() => {
    if (projectId == null) return;
    let active = true;
    repository.getPrototypes().then(
      (all) => {
        if (!active) return;
        setPrototypes(
          all.filter((p) => p.projectId === projectId).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
        );
      },
      () => {},
    );
    return () => {
      active = false;
    };
  }, [repository, projectId]);

  return prototypes;
}
