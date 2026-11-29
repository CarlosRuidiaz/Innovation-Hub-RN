import { Row } from "@/src/core/roble/guard";
import { KoraDataSource } from "./KoraDataSource";

// Los dispositivos Kora son del prototipo: no hay equipos reales con los que
// hablar. Esta fuente los simula, con sus tiempos de busqueda y conexion, y se
// usa tanto con Roble como en `npm run start:local`. Lo conectado dura lo que
// dura la app abierta.
export class KoraSimulatedDataSource implements KoraDataSource {
  private readonly devices: Row[] = [
    { _id: "kt1", kind: "touch", name: "KoraTouch_12_Joche", known: false, connected: false },
    { _id: "kp1", kind: "pen", name: "KoraPen_07_Joche", known: false, connected: false },
  ];

  private readonly documents: Row[] = [
    {
      _id: "kd1",
      title: "Prototipo: monopatín solar",
      description: "Propuesta de un nuevo medio de transporte que busca facilitar la movilidad de manera sostenible.",
      link: "koratouch.doc/234820/monopatin",
      innovation_type: "ambiental",
    },
    {
      _id: "kd2",
      title: "Macetas compostables",
      description: "Macetas hechas con residuos orgánicos que se siembran junto con la planta.",
      link: "koratouch.doc/234821/macetas",
      innovation_type: "ambiental",
    },
  ];

  // `latencyMs` es el tiempo de conectar; buscar toma lo mismo.
  constructor(private readonly latencyMs = 1500) {}

  async readKnownDevices(kind: string) {
    return this.copies((d) => d.kind === kind && d.known);
  }

  async scanDevices(kind: string) {
    await this.delay();
    for (const d of this.devices) if (d.kind === kind) d.known = true;
    return this.copies((d) => d.kind === kind);
  }

  async setConnected(id: string, connected: boolean) {
    if (connected) await this.delay();
    const device = this.devices.find((d) => d._id === id && d.known);
    if (device == null) return null;
    // Uno por tipo.
    if (connected) for (const d of this.devices) if (d.kind === device.kind) d.connected = false;
    device.connected = connected;
    return { ...device };
  }

  async readDocuments() {
    return this.documents.map((d) => ({ ...d }));
  }

  private copies(match: (d: Row) => boolean): Row[] {
    return this.devices.filter(match).map((d) => ({ ...d }));
  }

  private delay() {
    return new Promise<void>((resolve) => setTimeout(resolve, this.latencyMs));
  }
}
