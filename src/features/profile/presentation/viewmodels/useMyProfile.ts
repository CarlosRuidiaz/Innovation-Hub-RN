import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useMemo, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { applyEdits, ProfileEdits } from "../../domain/entities/ProfileEdits";
import { ProfileEditsRepository } from "../../domain/repositories/ProfileEditsRepository";
import { useProfile } from "../context/ProfileContext";

// El perfil que muestran Mi Perfil y Editar perfil: el de la cuenta con lo
// editado encima. Solo lo usan esas dos pantallas; el resto de la app sigue con
// `useProfile`, sin cambios.
export function useMyProfile() {
  const repository = useInject<ProfileEditsRepository>(TOKENS.ProfileEditsRepo);
  const { profile: account, isLoading, refresh: refreshAccount } = useProfile();
  const userId = account?.id ?? null;

  // De quien es lo leido: lo de otra cuenta no se muestra nunca. `fresh`: ya
  // contesto Roble. Antes se muestra lo guardado en el dispositivo, sin esperar.
  const [loaded, setLoaded] = useState<{ userId: string; edits: ProfileEdits | null; fresh: boolean } | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (userId == null) return;
      let active = true;
      (async () => {
        const saved = await repository.getSaved(userId);
        if (active) setLoaded({ userId, edits: saved, fresh: false });
        const edits = await repository.get(userId);
        if (active) setLoaded({ userId, edits, fresh: true });
      })();
      return () => {
        active = false;
      };
    }, [repository, userId]),
  );

  const current = userId != null && loaded?.userId === userId ? loaded : null;
  const profile = useMemo(() => (account && current ? applyEdits(account, current.edits) : null), [account, current]);

  const refresh = useCallback(async () => {
    await refreshAccount();
    if (userId == null) return;
    setLoaded({ userId, edits: await repository.get(userId), fresh: true });
  }, [refreshAccount, repository, userId]);

  const save = useCallback(
    async (edits: ProfileEdits) => {
      if (userId == null) return;
      await repository.save(userId, edits);
      setLoaded({ userId, edits, fresh: true });
    },
    [repository, userId],
  );

  return { profile, isLoading: isLoading || (account != null && current == null), isFresh: current?.fresh === true, refresh, save };
}
