import { Row } from "@/src/core/roble/guard";

// En filas: tabla local `project_images`.
export interface GalleryDataSource {
  readImages(filters: Row): Promise<Row[]>;
  createImage(row: Row): Promise<Row>;
}
