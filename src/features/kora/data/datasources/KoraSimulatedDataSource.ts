import { Row } from "@/src/core/roble/guard";
import { KoraDataSource } from "./KoraDataSource";

const MONOPATIN: Row = {
  title: "Prototipo: monopatín solar",
  description: "Propuesta de un nuevo medio de transporte que busca facilitar la movilidad de manera sostenible",
  innovation_type: "ambiental",
};
const SILLA: Row = {
  title: "Prototipo: silla plegable",
  description: "Una silla liviana que se guarda en la mochila para estudiar en cualquier espacio del campus.",
  innovation_type: "social",
};
const CESTA: Row = {
  title: "Prototipo: cesta compostable",
  description: "Una cesta hecha con residuos orgánicos que se siembra junto con la planta.",
  innovation_type: "ambiental",
};
const APP: Row = {
  title: "App de movilidad sostenible",
  description: "Rutas compartidas entre estudiantes que salen del mismo sector a la misma hora.",
  innovation_type: "tecnologica",
};

// Los dispositivos Kora son del prototipo: no hay equipos reales con los que
// hablar. Esta fuente los simula, con sus tiempos de busqueda y conexion, y se
// usa tanto con Roble como en `npm run start:local`. Lo conectado dura lo que
// dura la app abierta.
export class KoraSimulatedDataSource implements KoraDataSource {
  private readonly devices: Row[] = [
    { _id: "kt1", kind: "touch", name: "KoraTouch_12_Joche", connected: false },
    { _id: "kp1", kind: "pen", name: "KoraPen_11_Joche", connected: false },
  ];

  private readonly documents: Row[] = [
    this.document("kd1", "touch", "koratouch.doc/234820/monopatin", MONOPATIN),
    this.document("kd2", "pen", "korapen.doc/234820/monopatin-bocetos", MONOPATIN),
    this.document("kd3", "pen", "korapen.doc/234820/monopatin-notas", MONOPATIN),
    this.document("kd4", "pdf", "pdf.doc/234820/monopatin-informe", MONOPATIN),
    this.document("kd5", "touch", "koratouch.doc/234820/silla-plegable", SILLA),
    this.document("kd6", "pen", "korapen.doc/234820/cesta", CESTA),
    this.document("kd7", "touch", "koratouch.doc/234820/app-movil", APP),
  ];

  // `latencyMs` es el tiempo de conectar; buscar toma lo mismo.
  constructor(private readonly latencyMs = 1500) {}

  async readKnownDevices(kind: string) {
    return this.copies((d) => d.kind === kind);
  }

  async scanDevices(kind: string) {
    await this.delay();
    return this.copies((d) => d.kind === kind);
  }

  async setConnected(id: string, connected: boolean) {
    if (connected) await this.delay();
    const device = this.devices.find((d) => d._id === id);
    if (device == null) return null;
    // Uno por tipo.
    if (connected) for (const d of this.devices) if (d.kind === device.kind) d.connected = false;
    device.connected = connected;
    return { ...device };
  }

  async readDocuments() {
    return this.documents.map((d) => ({ ...d }));
  }

  private document(id: string, kind: string, link: string, of: Row): Row {
    return { _id: id, kind, link, ...of };
  }

  private copies(match: (d: Row) => boolean): Row[] {
    return this.devices.filter(match).map((d) => ({ ...d }));
  }

  private delay() {
    return new Promise<void>((resolve) => setTimeout(resolve, this.latencyMs));
  }
}
