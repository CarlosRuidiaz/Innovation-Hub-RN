import { useCallback, useEffect, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { KoraDocument } from "../../domain/entities/KoraDocument";
import { KoraRepository } from "../../domain/repositories/KoraRepository";

export function useKoraDocumentsViewModel() {
  const repository = useInject<KoraRepository>(TOKENS.KoraRepo);
  const [documents, setDocuments] = useState<KoraDocument[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    repository.getDocuments().then(
      (found) => {
        if (!active) return;
        setDocuments(found);
        setFailed(false);
      },
      () => {
        if (active) setFailed(true);
      },
    );
    return () => {
      active = false;
    };
  }, [repository, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  return { documents, failed, reload };
}
