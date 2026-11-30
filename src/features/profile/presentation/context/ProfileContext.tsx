import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { useSession } from "@/src/features/auth/presentation/context/SessionContext";
import { Profile } from "../../domain/entities/Profile";
import { applyEdits, ProfileEdits } from "../../domain/entities/ProfileEdits";
import { ProfileEditsRepository } from "../../domain/repositories/ProfileEditsRepository";
import { ProfileRepository } from "../../domain/repositories/ProfileRepository";
import { useSaveMyPublicProfile } from "../viewmodels/useSaveMyPublicProfile";

export type ProfileViewModel = {
  // El perfil de quien tiene la sesion, con lo editado encima, o `null` sin
  // sesion o mientras carga.
  profile: Profile | null;
  isLoading: boolean;
  // Ya contesto Roble sobre lo editado. Antes se muestra lo guardado en el
  // dispositivo, sin esperar.
  isFresh: boolean;
  refresh: () => Promise<void>;
  // «Editar perfil». Lanza `ProfileFailure` si no se pudo guardar.
  saveEdits: (edits: ProfileEdits) => Promise<void>;
};

const ProfileContext = createContext<ProfileViewModel | undefined>(undefined);

// Lo ultimo que se cargo, y para quien: la cuenta y lo editado.
// `confirmed`: lo editado lo dijo Roble, no es lo guardado en el dispositivo.
type Loaded = { userId: string; account: Profile | null; edits: ProfileEdits | null; fresh: boolean; confirmed: boolean };

// El perfil de la sesion, compartido por toda la app: el `ProfileController`
// de Flutter. Su `id` es el `userId` de la sesion.
//
// El perfil es de quien tenga la sesion: si entra otra cuenta se vuelve a
// pedir, y al cerrar sesion se limpia (`sessionChanges` en Flutter). Un perfil
// cargado para otra cuenta no se muestra nunca.
export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const repository = useInject<ProfileRepository>(TOKENS.ProfileRepo);
  const editsRepository = useInject<ProfileEditsRepository>(TOKENS.ProfileEditsRepo);
  const { user } = useSession();
  const userId = user?.userId ?? null;

  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  // Solo vale la ultima peticion: si la sesion cambia a mitad de camino, la
  // respuesta vieja no pisa el perfil nuevo.
  const requestRef = useRef(0);

  const load = useCallback(
    async (forUser: string) => {
      const request = ++requestRef.current;
      let account: Profile | null;
      try {
        account = await repository.getCurrentProfile();
      } catch {
        // Sin sesion no hay perfil, y eso no es un fallo que deba reventar una
        // pantalla: se deja vacio y quien lo pinte decide que mostrar.
        account = null;
      }
      const id = account?.id;
      if (id == null) {
        if (request === requestRef.current) setLoaded({ userId: forUser, account, edits: null, fresh: true, confirmed: false });
        return;
      }
      const saved = await editsRepository.getSaved(id);
      if (request === requestRef.current) setLoaded({ userId: forUser, account, edits: saved, fresh: false, confirmed: false });
      let edits = saved;
      let confirmed = false;
      try {
        edits = await editsRepository.get(id);
        confirmed = true;
      } catch {
        // Sin red o sin la tabla, se queda con lo guardado en el dispositivo.
      }
      if (request === requestRef.current) setLoaded({ userId: forUser, account, edits, fresh: true, confirmed });
    },
    [repository, editsRepository],
  );

  useEffect(() => {
    if (userId != null) load(userId);
  }, [userId, load]);

  const refresh = useCallback(async () => {
    if (userId == null) return;
    setRefreshing(true);
    try {
      await load(userId);
    } finally {
      setRefreshing(false);
    }
  }, [userId, load]);

  const saveEdits = useCallback(
    async (edits: ProfileEdits) => {
      if (userId == null) return;
      await editsRepository.save(userId, edits);
      // Una lectura en camino trae lo de antes: ya no vale.
      requestRef.current += 1;
      setLoaded((prev) => (prev?.userId === userId ? { ...prev, edits, fresh: true, confirmed: true } : prev));
    },
    [editsRepository, userId],
  );

  const current = userId != null && loaded?.userId === userId ? loaded : null;
  const isLoading = (userId != null && current == null) || refreshing;

  const profile = useMemo(() => (current?.account ? applyEdits(current.account, current.edits) : null), [current]);

  // Lo publico del perfil, con lo editado, queda a la vista del equipo
  // (`public_profiles`). Solo cuando Roble ya dijo que hay editado: antes se
  // publicaria lo del registro encima de lo nuevo.
  useSaveMyPublicProfile(current?.confirmed ? profile : null);

  const value = useMemo<ProfileViewModel>(
    () => ({
      profile,
      isLoading,
      isFresh: current?.fresh === true,
      refresh,
      saveEdits,
    }),
    [profile, current, isLoading, refresh, saveEdits],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile must be used inside ProfileProvider");
  return ctx;
}
