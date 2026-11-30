import { Row } from "@/src/core/roble/guard";
import { RobleClient } from "@/src/core/roble/RobleClient";
import { PublicProfileDataSource } from "./PublicProfileDataSource";

// Habla con Roble. No decide nada y deja subir las excepciones.
export class PublicProfileRemoteDataSource implements PublicProfileDataSource {
  constructor(private readonly client: RobleClient) {}

  read(filters: Row) {
    return this.client.db.read(RobleClient.publicProfiles, filters);
  }

  create(row: Row) {
    return this.client.db.create(RobleClient.publicProfiles, row);
  }

  update(id: string, row: Row) {
    return this.client.db.update(RobleClient.publicProfiles, id, row);
  }
}
