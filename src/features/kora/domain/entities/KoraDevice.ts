// Un dispositivo del ecosistema Kora. Kora Touch proyecta documentos; Kora Pen
// guarda notas.
export type KoraKind = "touch" | "pen";

export type KoraDevice = {
  id: string;
  kind: KoraKind;
  name: string;
  connected: boolean;
};

export const koraKindName = (kind: KoraKind) => (kind === "touch" ? "Kora Touch" : "Kora Pen");
