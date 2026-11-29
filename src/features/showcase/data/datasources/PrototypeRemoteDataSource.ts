import { Row } from "@/src/core/roble/guard";
import { RobleClient } from "@/src/core/roble/RobleClient";
import { PrototypeDataSource } from "./PrototypeDataSource";

// Habla con la tabla `prototypes` de Roble. No decide nada y deja subir las
// excepciones.
export class PrototypeRemoteDataSource implements PrototypeDataSource {
  constructor(private readonly client: RobleClient) {}

  readPrototypes(filters?: Row) {
    return this.client.db.read(RobleClient.prototypes, filters ?? {});
  }

  createPrototype(row: Row) {
    return this.client.db.create(RobleClient.prototypes, row);
  }
}
