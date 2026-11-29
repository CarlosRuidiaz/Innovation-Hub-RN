import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMemo } from "react";

import { InnovationTypeKey } from "@/src/core/catalogs";
import { ProjectStage } from "@/src/features/project/domain/entities/ProjectStage";

// Lo escrito en «Nueva idea de proyecto» que todavia no se publica. Vive solo
// en el dispositivo y con la cuenta en la clave: si otra persona entra en el
// mismo telefono, no ve el borrador ajeno.
export type IdeaDraft = {
  title: string;
  innovationType: InnovationTypeKey | null;
  problem: string;
  description: string;
  stage: ProjectStage | null;
  maxMembers: number;
  skillsWanted: string[];
  tags: string[];
  photos: string[];
};

const keyFor = (userId: string) => `innovation-hub.idea-draft.${userId}`;

function parse(text: string | null): IdeaDraft | null {
  if (text == null) return null;
  try {
    const raw = JSON.parse(text) as Partial<IdeaDraft>;
    const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
    return {
      title: typeof raw.title === "string" ? raw.title : "",
      innovationType: (raw.innovationType as InnovationTypeKey | null | undefined) ?? null,
      problem: typeof raw.problem === "string" ? raw.problem : "",
      description: typeof raw.description === "string" ? raw.description : "",
      stage: (raw.stage as ProjectStage | null | undefined) ?? null,
      maxMembers: typeof raw.maxMembers === "number" ? raw.maxMembers : 0,
      skillsWanted: list(raw.skillsWanted),
      tags: list(raw.tags),
      photos: list(raw.photos),
    };
  } catch {
    // Un borrador dañado es como no tener borrador.
    return null;
  }
}

// Guardar, leer y borrar el borrador de la idea de `userId`. Sin cuenta
// conocida no hay borrador: no se lee ni se guarda nada.
export function useIdeaDraft(userId: string | null | undefined) {
  return useMemo(
    () => ({
      ready: !!userId,
      load: async () => (userId ? parse(await AsyncStorage.getItem(keyFor(userId))) : null),
      save: async (draft: IdeaDraft) => {
        if (!userId) throw new Error("Sin cuenta");
        await AsyncStorage.setItem(keyFor(userId), JSON.stringify(draft));
      },
      clear: async () => {
        if (userId) await AsyncStorage.removeItem(keyFor(userId));
      },
    }),
    [userId],
  );
}
