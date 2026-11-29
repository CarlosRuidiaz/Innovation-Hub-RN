import { Row } from "@/src/core/roble/guard";

// En filas, como las demas fuentes.
export interface KoraDataSource {
  readKnownDevices(kind: string): Promise<Row[]>;
  scanDevices(kind: string): Promise<Row[]>;
  setConnected(id: string, connected: boolean): Promise<Row | null>;
  readDocuments(): Promise<Row[]>;
}
