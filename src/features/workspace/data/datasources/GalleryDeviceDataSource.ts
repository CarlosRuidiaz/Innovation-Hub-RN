import { LocalRows } from "@/src/core/data/LocalRows";
import { Row } from "@/src/core/roble/guard";
import { GalleryDataSource } from "./GalleryDataSource";

// Las fotos guardadas solo en este dispositivo: Roble no recibe archivos.
export class GalleryDeviceDataSource implements GalleryDataSource {
  private readonly rows = new LocalRows("innovation-hub.project_images");

  readImages(filters: Row) {
    return this.rows.read(filters);
  }

  createImage(row: Row) {
    return this.rows.create(row);
  }
}
