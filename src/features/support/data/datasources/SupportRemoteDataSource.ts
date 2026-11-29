import { Row } from "@/src/core/roble/guard";
import { RobleClient } from "@/src/core/roble/RobleClient";
import { SupportDataSource } from "./SupportDataSource";

// Habla con Roble sobre los apoyos. No decide nada y deja subir las
// excepciones.
export class SupportRemoteDataSource implements SupportDataSource {
  constructor(private readonly client: RobleClient) {}

  readSupports(filters: Row) {
    return this.client.db.read(RobleClient.projectSupports, filters);
  }

  createSupport(row: Row) {
    return this.client.db.create(RobleClient.projectSupports, row);
  }

  async updateSupport(id: string, changes: Row) {
    await this.client.db.update(RobleClient.projectSupports, id, changes);
  }
}
