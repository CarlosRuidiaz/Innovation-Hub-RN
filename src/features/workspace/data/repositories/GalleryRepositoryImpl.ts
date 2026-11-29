import { guardRoble } from "@/src/core/roble/guard";
import { ProjectImage } from "../../domain/entities/ProjectImage";
import { GalleryRepository } from "../../domain/repositories/GalleryRepository";
import { WorkspaceFailure } from "../../domain/WorkspaceFailure";
import { GalleryDataSource } from "../datasources/GalleryDataSource";
import { ProjectImageMapper } from "../mappers/ProjectImageMapper";

const failure = (m: string) => new WorkspaceFailure(m);

export class GalleryRepositoryImpl implements GalleryRepository {
  constructor(private readonly source: GalleryDataSource) {}

  getImages(projectId: string) {
    return guardRoble(async () => {
      const rows = await this.source.readImages({ project_id: projectId });
      return rows.map(ProjectImageMapper.fromRow).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    }, failure);
  }

  // Una por una, para que queden en el orden en que se eligieron.
  addImages(images: ProjectImage[]) {
    return guardRoble(async () => {
      const saved: ProjectImage[] = [];
      for (const image of images) {
        saved.push(ProjectImageMapper.fromRow(await this.source.createImage(ProjectImageMapper.toNewRow(image))));
      }
      return saved;
    }, failure);
  }
}
