import { KoraKind } from "../../domain/entities/KoraDevice";
import { KoraFailure } from "../../domain/KoraFailure";
import { KoraRepository } from "../../domain/repositories/KoraRepository";
import { KoraDataSource } from "../datasources/KoraDataSource";
import { KoraMapper } from "../mappers/KoraMapper";

const GONE = "Ese dispositivo ya no está cerca. Vuelve a buscar.";

export class KoraRepositoryImpl implements KoraRepository {
  constructor(private readonly source: KoraDataSource) {}

  async getDevices(kind: KoraKind) {
    return (await this.source.readKnownDevices(kind)).map(KoraMapper.deviceFromRow);
  }

  async searchDevices(kind: KoraKind) {
    return (await this.source.scanDevices(kind)).map(KoraMapper.deviceFromRow);
  }

  async connect(deviceId: string) {
    const row = await this.source.setConnected(deviceId, true);
    if (row == null) throw new KoraFailure(GONE);
    return KoraMapper.deviceFromRow(row);
  }

  async disconnect(deviceId: string) {
    const row = await this.source.setConnected(deviceId, false);
    if (row == null) throw new KoraFailure(GONE);
  }

  async getDocuments() {
    return (await this.source.readDocuments()).map(KoraMapper.documentFromRow);
  }
}
