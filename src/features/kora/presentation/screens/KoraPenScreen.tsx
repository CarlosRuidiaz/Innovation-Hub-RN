import React from "react";

import { KoraDeviceView } from "../components/KoraDeviceView";

// «Kora Pen», desde Ajustes y dispositivos.
export default function KoraPenScreen() {
  return <KoraDeviceView kind="pen" testID={KoraPenScreen.key} />;
}

KoraPenScreen.key = "KoraPenPage";
