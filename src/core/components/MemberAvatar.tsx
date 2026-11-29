import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

// Las dos primeras iniciales de un nombre, en mayusculas; sin nombre, "?".
export function initialsOf(name: string): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .filter((p) => p.length > 0)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");
  return letters.length === 0 ? "?" : letters;
}

const AVATAR_COLORS = [AppColors.primary, AppColors.orange, AppColors.lilac] as const;

// El color de una persona sale de su nombre: es el mismo en el equipo, en las
// tareas, en el chat y en las postulaciones.
export function avatarColorOf(name: string): string {
  let sum = 0;
  for (const letter of name.trim()) sum += letter.charCodeAt(0);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
}

type Size = "normal" | "small" | "large";

const SIZES: Record<Size, number> = {
  normal: AppTokens.avatarSize,
  small: AppTokens.avatarSizeSmall,
  large: AppTokens.avatarSizeLarge,
};

// El circulo con iniciales: de 40 en el equipo, de 28 en las tareas y de 64 en
// el perfil del solicitante.
export function MemberAvatar({ name, size = "normal" }: { name: string; size?: Size }) {
  return (
    <View
      style={[
        styles.circle,
        { width: SIZES[size], height: SIZES[size], backgroundColor: avatarColorOf(name) },
        size === "small" ? styles.outlined : null,
      ]}
    >
      <Text style={size === "small" ? styles.smallText : size === "large" ? styles.largeText : AppTypography.avatarInitials}>
        {initialsOf(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: "center", justifyContent: "center", borderRadius: AppTokens.pillRadius },
  outlined: { borderWidth: AppTokens.chipBorderWidth, borderColor: AppColors.ink },
  smallText: { ...AppTypography.avatarInitialsSmall, color: AppColors.white },
  largeText: { ...AppTypography.titleLarge, color: AppColors.white },
});
