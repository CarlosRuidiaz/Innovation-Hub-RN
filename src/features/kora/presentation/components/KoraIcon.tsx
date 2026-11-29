import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";

import { AppColors, AppTokens } from "@/src/theme/tokens";

export type KoraIconName = "touch" | "pen" | "document" | "info";

// Los iconos de Kora, los mas parecidos a los de Figma: el aro del Touch, el
// lapiz de linea, el documento y la informacion.
export function KoraIcon({ name, size = AppTokens.iconSize, color = AppColors.accent }: { name: KoraIconName; size?: number; color?: string }) {
  switch (name) {
    case "touch":
      return <MaterialIcons name="album" size={size} color={color} />;
    case "pen":
      return <MaterialCommunityIcons name="pencil-outline" size={size} color={color} />;
    case "document":
      return <MaterialCommunityIcons name="file-document" size={size} color={color} />;
    case "info":
      return <MaterialIcons name="info-outline" size={size} color={color} />;
  }
}
