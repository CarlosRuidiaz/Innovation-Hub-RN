import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef } from "react";

import { useNotificationsViewModel } from "../viewmodels/useNotificationsViewModel";

type NotificationsValue = ReturnType<typeof useNotificationsViewModel> & {
  // Recarga si la ultima carga tiene mas de un minuto: la usa la barra
  // inferior al cambiar de pestaña, para que el numero no quede viejo.
  loadIfStale: () => void;
};

const NotificationsContext = createContext<NotificationsValue | null>(null);

const STALE_MS = 60_000;

// Los avisos, compartidos entre la pestaña Notificaciones y la barra inferior,
// que muestra cuántos hay sin leer (pruebas contra Roble, 2026-11-29). Va
// alrededor de las pestañas, con la sesión ya abierta.
export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const vm = useNotificationsViewModel();
  const { load } = vm;
  const lastLoad = useRef(0);

  const loadTracked = useCallback(async () => {
    lastLoad.current = Date.now();
    await load();
  }, [load]);

  const loadIfStale = useCallback(() => {
    if (Date.now() - lastLoad.current > STALE_MS) loadTracked();
  }, [loadTracked]);

  useEffect(() => {
    loadTracked();
  }, [loadTracked]);

  const value = useMemo(() => ({ ...vm, load: loadTracked, loadIfStale }), [vm, loadTracked, loadIfStale]);
  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

// La pantalla usa los avisos compartidos; sola (en las pruebas), los suyos.
export function useNotifications() {
  const shared = useContext(NotificationsContext);
  const own = useNotificationsViewModel();
  return shared ?? own;
}

// Cuántos avisos hay sin leer; 0 fuera de las pestañas.
export function useUnreadNotifications() {
  const shared = useContext(NotificationsContext);
  return { count: shared?.unreadCount ?? 0, loadIfStale: shared?.loadIfStale };
}
