import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { useSession } from "@/src/features/auth/presentation/context/SessionContext";
import { SupportRepository } from "../../domain/repositories/SupportRepository";

// Los proyectos que apoya la cuenta de la sesion y cuantos apoyos tiene cada
// proyecto. Lo comparten el boton «Apoyar» del detalle y el ♡ de las tarjetas.
// Se vuelve a cargar cuando cambia la sesion. Envuelto en `App.tsx`.
export type SupportsValue = {
  isSupporting: (projectId: string | null) => boolean;
  // Devuelve si quedo guardado.
  toggleSupport: (projectId: string, active: boolean) => Promise<boolean>;
  supportersOf: (projectId: string | null) => number;
  // Recarga los apoyos propios y los conteos.
  reload: () => Promise<void>;
};

const SupportsContext = createContext<SupportsValue | undefined>(undefined);

export function SupportsProvider({ children }: { children: React.ReactNode }) {
  const repo = useInject<SupportRepository>(TOKENS.SupportRepo);
  const { user } = useSession();
  const userId = user?.userId ?? null;

  // Los apoyados y de quien son: los de otra cuenta no se muestran nunca.
  const [mine, setMine] = useState<{ userId: string; projectIds: Set<string> } | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  // Solo vale la ultima peticion: una respuesta vieja no pisa la nueva.
  const requestRef = useRef(0);

  const load = useCallback(async () => {
    const request = ++requestRef.current;
    const [own, all] = await Promise.all([
      userId ? repo.getSupportsByUser(userId).catch(() => null) : Promise.resolve(null),
      repo.countSupporters().catch(() => null),
    ]);
    if (request !== requestRef.current) return;
    if (userId && own) setMine({ userId, projectIds: new Set(own.map((s) => s.projectId)) });
    // Sin conteos, las tarjetas muestran los que habia.
    if (all) setCounts(all);
  }, [repo, userId]);

  useEffect(() => {
    // Dentro de la promesa: si falla, aunque sea al llamarla, la app sigue.
    Promise.resolve().then(load);
  }, [load]);

  const supported = useMemo(
    () => (userId != null && mine?.userId === userId ? mine.projectIds : new Set<string>()),
    [mine, userId],
  );

  const isSupporting = useCallback((projectId: string | null) => projectId != null && supported.has(projectId), [supported]);

  const supportersOf = useCallback((projectId: string | null) => (projectId ? (counts[projectId] ?? 0) : 0), [counts]);

  // Cambia la lista local sin esperar a recargar desde el servidor.
  const toggleSupport = useCallback(
    async (projectId: string, active: boolean) => {
      if (!userId) return false;
      const was = supported.has(projectId);
      try {
        await repo.toggleSupport(userId, projectId, active);
      } catch {
        return false;
      }
      if (was !== active) {
        setCounts((prev) => ({ ...prev, [projectId]: Math.max(0, (prev[projectId] ?? 0) + (active ? 1 : -1)) }));
      }
      setMine((prev) => {
        const ids = new Set(prev?.userId === userId ? prev.projectIds : []);
        if (active) ids.add(projectId);
        else ids.delete(projectId);
        return { userId, projectIds: ids };
      });
      return true;
    },
    [repo, userId, supported],
  );

  const value = useMemo<SupportsValue>(
    () => ({ isSupporting, toggleSupport, supportersOf, reload: load }),
    [isSupporting, toggleSupport, supportersOf, load],
  );

  return <SupportsContext.Provider value={value}>{children}</SupportsContext.Provider>;
}

export function useSupports(): SupportsValue {
  const ctx = useContext(SupportsContext);
  if (!ctx) throw new Error("SupportsProvider no encontrado");
  return ctx;
}
