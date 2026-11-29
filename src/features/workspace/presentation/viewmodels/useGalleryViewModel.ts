import { useCallback, useEffect, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { ProgressUpdate } from "../../domain/entities/ProgressUpdate";
import { newProjectImage, ProjectImage } from "../../domain/entities/ProjectImage";
import { GalleryRepository } from "../../domain/repositories/GalleryRepository";

// Las fotos de un proyecto. `updates` es la lista de avances del espacio de
// trabajo: al recargarla (volver de publicar, deslizar) se vuelven a pedir.
export function useGalleryViewModel(projectId: string, updates: ProgressUpdate[]) {
  const repository = useInject<GalleryRepository>(TOKENS.GalleryRepo);
  const [images, setImages] = useState<ProjectImage[]>([]);

  useEffect(() => {
    let active = true;
    repository.getImages(projectId).then(
      (found) => {
        if (active) setImages(found);
      },
      // Si falla, se queda lo que habia.
      () => undefined,
    );
    return () => {
      active = false;
    };
  }, [repository, projectId, updates]);

  const imagesOf = useCallback((updateId: string | null) => images.filter((i) => i.updateId === updateId), [images]);

  // Sube fotos sueltas, sin avance. Si falla, la excepcion llega a la pantalla.
  const add = useCallback(
    async (uris: string[], title: string) => {
      await repository.addImages(uris.map((uri) => newProjectImage({ projectId, updateId: "", title, uri })));
      setImages(await repository.getImages(projectId));
    },
    [repository, projectId],
  );

  return { images, imagesOf, add };
}

// Guarda las fotos elegidas al publicar un avance.
export function useSaveImages() {
  const repository = useInject<GalleryRepository>(TOKENS.GalleryRepo);
  return useCallback(
    (update: ProgressUpdate, uris: string[]) =>
      repository.addImages(
        uris.map((uri) =>
          newProjectImage({ projectId: update.projectId, updateId: update.id ?? "", title: update.title, uri }),
        ),
      ),
    [repository],
  );
}
