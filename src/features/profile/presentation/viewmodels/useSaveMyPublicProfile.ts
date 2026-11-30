import { useEffect, useMemo, useRef } from "react";

import { useDI } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { Profile } from "../../domain/entities/Profile";
import { PublicProfileRepository } from "../../domain/repositories/PublicProfileRepository";

// Cada vez que el perfil de la sesion carga o cambia, deja su parte publica en
// `public_profiles` para que el equipo la vea. Si el perfil no cambio, no se
// vuelve a escribir. «Editar perfil» cambia el perfil de `ProfileContext`, asi
// que no tiene que hacer nada mas. Las escrituras van en fila: dos seguidas no
// se pisan ni crean dos filas.
export function useSaveMyPublicProfile(profile: Profile | null) {
  const c = useDI();
  // Las pruebas que arman su propio contenedor pueden no registrarlo.
  const repository = useMemo(
    () => (c.has(TOKENS.PublicProfileRepo) ? c.resolve<PublicProfileRepository>(TOKENS.PublicProfileRepo) : null),
    [c],
  );
  const savedRef = useRef("");
  const queueRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    if (repository == null || profile?.id == null) return;
    const { id, fullName, academicProgram, semester, skills, bio, role } = profile;
    const key = JSON.stringify([id, fullName, academicProgram, semester, skills, bio, role]);
    if (savedRef.current === key) return;
    savedRef.current = key;
    queueRef.current = queueRef.current.then(() => repository.saveMine(profile)).catch(() => undefined);
  }, [profile, repository]);
}
