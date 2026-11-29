import { KoraDevice, KoraKind } from "../entities/KoraDevice";
import { KoraDocument } from "../entities/KoraDocument";

export interface KoraRepository {
  // «Mis dispositivos»: los que ya se conocen, sin volver a buscar.
  getDevices(kind: KoraKind): Promise<KoraDevice[]>;

  // Busca los que estan cerca y devuelve todos los encontrados.
  searchDevices(kind: KoraKind): Promise<KoraDevice[]>;

  // Solo uno conectado por tipo: conectar otro suelta el anterior.
  connect(deviceId: string): Promise<KoraDevice>;

  disconnect(deviceId: string): Promise<void>;

  getDocuments(): Promise<KoraDocument[]>;
}
