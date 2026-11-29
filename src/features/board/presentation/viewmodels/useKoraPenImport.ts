import { useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { KoraDevice } from "@/src/features/kora/domain/entities/KoraDevice";
import { KoraRepository } from "@/src/features/kora/domain/repositories/KoraRepository";
import { KORA_PEN_NOTES, PenNote } from "../koraPenNotes";

// «Importar del Kora Pen»: busca el Pen conectado (T12) y ofrece traer sus
// notas al tablero. Sin Pen conectado, la hoja invita a conectarlo.
export function useKoraPenImport() {
  const kora = useInject<KoraRepository>(TOKENS.KoraRepo);
  const [state, setState] = useState<
    { phase: "closed" } | { phase: "none" } | { phase: "found"; pen: KoraDevice; notes: PenNote[] }
  >({ phase: "closed" });

  async function open() {
    try {
      const pen = (await kora.getDevices("pen")).find((d) => d.connected);
      setState(pen ? { phase: "found", pen, notes: KORA_PEN_NOTES } : { phase: "none" });
    } catch {
      setState({ phase: "none" });
    }
  }

  return { state, open, close: () => setState({ phase: "closed" }) };
}
