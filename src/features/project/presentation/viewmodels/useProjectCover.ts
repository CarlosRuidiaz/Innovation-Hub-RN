import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { GalleryRepository } from "@/src/features/workspace/domain/repositories/GalleryRepository";
import { Project } from "../../domain/entities/Project";

// La portada del proyecto: la primera foto que se le puso al crearlo. Crear
// idea las deja en la Galeria con el titulo de la idea y sin avance, y asi se
// distinguen de las demas. Sin foto, `null`.
export function useProjectCover({ id, title }: Project): string | null {
  const gallery = useInject<GalleryRepository>(TOKENS.GalleryRepo);
  const [cover, setCover] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      if (id == null) return;
      gallery.getImages(id).then(
        (images) => {
          const own = images.filter((i) => i.updateId === "" && i.title === title);
          // La galeria viene con la mas reciente primero.
          if (active) setCover(own[own.length - 1]?.uri ?? null);
        },
        () => undefined,
      );
      return () => {
        active = false;
      };
    }, [gallery, id, title]),
  );

  return cover;
}
