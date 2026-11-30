import { useCallback, useEffect, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { useSession } from "@/src/features/auth/presentation/context/SessionContext";
import { Application } from "../../domain/entities/Application";
import { ApplicationRepository } from "../../domain/repositories/ApplicationRepository";

export type MyApplication = {
  // La postulacion viva del estudiante en ese proyecto, o `null`.
  application: Application | null;
  loading: boolean;
  // Ya se sabe si hay postulacion: antes, `null` no quiere decir que no la haya.
  // Recargar no lo apaga.
  ready: boolean;
  refresh: () => Promise<void>;
};

// El rechazo tambien cuenta: quien fue rechazado no vuelve a ver «Postularme».
const LIVE_STATUSES = ["pending", "accepted", "removed", "rejected"];

// Reemplaza `vigenteEn` y `fueRemovidoDe` de `ApplicationController`, que el
// detalle del proyecto usa para saber si el estudiante es miembro (y si puede
// ver el espacio de trabajo).
//
// Lo completa el carril 2: pedir al repositorio las postulaciones del
// estudiante de la sesion y devolver la de `projectId`.
export function useMyApplication(projectId: string): MyApplication {
  const repository = useInject<ApplicationRepository>(TOKENS.ApplicationRepo);
  const { user } = useSession();
  const userId = user?.userId ?? null;

  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(false);
  // De quien y de que proyecto es lo que se sabe.
  const key = `${userId ?? ""}|${projectId}`;
  const [readyKey, setReadyKey] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!userId) {
      setApplication(null);
      setReadyKey(key);
      return;
    }
    setLoading(true);
    try {
      const apps = await repository.getMyApplications(userId);
      const found = apps.find(
        (a) => a.projectId === projectId && LIVE_STATUSES.includes(a.status),
      );
      setApplication(found ?? null);
    } catch {
      setApplication(null);
    } finally {
      setLoading(false);
      setReadyKey(key);
    }
  }, [repository, userId, projectId, key]);

  useEffect(() => {
    let active = true;
    if (!userId) {
      Promise.resolve().then(() => {
        if (!active) return;
        setApplication(null);
        setReadyKey(key);
      });
      return;
    }
    repository.getMyApplications(userId).then(
      (apps) => {
        if (active) {
          const found = apps.find(
            (a) => a.projectId === projectId && LIVE_STATUSES.includes(a.status),
          );
          setApplication(found ?? null);
          setReadyKey(key);
        }
      },
      () => {
        if (active) {
          setApplication(null);
          setReadyKey(key);
        }
      },
    );
    return () => {
      active = false;
    };
  }, [repository, userId, projectId, key]);

  return { application, loading, ready: readyKey === key, refresh };
}
