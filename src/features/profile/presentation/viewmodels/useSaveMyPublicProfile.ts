import { useEffect, useMemo, useRef } from "react";

import { useDI } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { Profile } from "../../domain/entities/Profile";
import { PublicProfileRepository } from "../../domain/repositories/PublicProfileRepository";

// Cada vez que el perfil de la sesion carga o cambia, deja su parte publica en
// `public_profiles` para que el equipo la vea. Si el perfil no cambio, no se
// vuelve a escribir. Quien agregue «Editar perfil» no tiene que hacer nada mas
// que recargar el perfil (`refresh` de `ProfileContext`).
export function useSaveMyPublicProfile(profile: Profile | null) {
  const c = useDI();
  // Las pruebas que arman su propio contenedor pueden no registrarlo.
  const repository = useMemo(
    () => (c.has(TOKENS.PublicProfileRepo) ? c.resolve<PublicProfileRepository>(TOKENS.PublicProfileRepo) : null),
    [c],
  );
  const savedRef = useRef("");

  useEffect(() => {
    if (repository == null || profile?.id == null) return;
    const { id, fullName, academicProgram, semester, skills, bio, role } = profile;
    const key = JSON.stringify([id, fullName, academicProgram, semester, skills, bio, role]);
    if (savedRef.current === key) return;
    savedRef.current = key;
    repository.saveMine(profile);
  }, [profile, repository]);
}
