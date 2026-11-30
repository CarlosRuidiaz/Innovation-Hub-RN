import { useEffect, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { Profile } from "../../domain/entities/Profile";
import { PublicProfileRepository } from "../../domain/repositories/PublicProfileRepository";

// El perfil publico de otra persona. `profile` es `null` mientras carga y si
// esa persona todavia no ha abierto la app con esta version.
export function useMemberProfile(userId: string) {
  const repository = useInject<PublicProfileRepository>(TOKENS.PublicProfileRepo);
  const [state, setState] = useState<{ userId: string; profile: Profile | null } | null>(null);

  useEffect(() => {
    let alive = true;
    repository.getProfile(userId).then((profile) => {
      if (alive) setState({ userId, profile });
    });
    return () => {
      alive = false;
    };
  }, [repository, userId]);

  const current = state?.userId === userId ? state : null;
  return { profile: current?.profile ?? null, isLoading: current == null };
}
