import { Row } from "@/src/core/roble/guard";
import { RobleClient } from "@/src/core/roble/RobleClient";
import { ProfileEditsDataSource } from "./ProfileEditsDataSource";

// Habla con Roble sobre `profile_edits` y ninguna otra tabla. No decide nada y
// deja subir las excepciones.
export class ProfileEditsRemoteDataSource implements ProfileEditsDataSource {
  constructor(private readonly client: RobleClient) {}

  readEdits(filters: Row) {
    return this.client.db.read(RobleClient.profileEdits, filters);
  }

  createEdits(row: Row) {
    return this.client.db.create(RobleClient.profileEdits, row);
  }

  async updateEdits(id: string, changes: Row) {
    await this.client.db.update(RobleClient.profileEdits, id, changes);
  }
}
