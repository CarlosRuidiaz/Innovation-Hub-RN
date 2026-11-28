import { DummyData, matchesRow } from "@/src/core/data/dummyData";
import { Row } from "@/src/core/roble/guard";
import { GalleryDataSource } from "./GalleryDataSource";

// Las mismas filas, servidas desde memoria.
export class GalleryInMemoryDataSource implements GalleryDataSource {
  constructor(private readonly data: DummyData) {}

  async readImages(filters: Row) {
    await this.data.delay();
    return this.data.projectImages.filter((r) => matchesRow(r, filters));
  }

  async createImage(row: Row) {
    await this.data.delay(0.5);
    const stored = { ...row, _id: this.data.nextId("pi") };
    this.data.projectImages.push(stored);
    return stored;
  }
}
