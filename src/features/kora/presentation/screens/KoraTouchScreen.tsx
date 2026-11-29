import React from "react";

import { KoraDeviceView } from "../components/KoraDeviceView";

// «Kora Touch», desde Ajustes y dispositivos.
export default function KoraTouchScreen() {
  return <KoraDeviceView kind="touch" testID={KoraTouchScreen.key} />;
}

KoraTouchScreen.key = "KoraTouchPage";
