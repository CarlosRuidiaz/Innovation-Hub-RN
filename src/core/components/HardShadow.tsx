import React from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";

import { AppColors, AppTokens } from "@/src/theme/tokens";

// La sombra dura de KORA: un bloque de tinta corrido 3 · 3 detras de la caja,
// sin difuminado (guia de estilo, seccion 3). No es `elevation` ni `shadow*`:
// Android no deja desplazar una sombra sin difuminarla. Es una vista del color
// de la sombra, del mismo radio que la caja, que se ve igual en Android, iOS y
// el navegador.
//
// La caja de adentro siempre debe tener relleno: si no, la sombra se ve a
// traves del texto. `style` va a la vista de afuera (margenes, `flex`,
// `alignSelf`), y `radius` debe ser el mismo de la caja.
type Props = {
  children: React.ReactNode;
  // Un radio para las cuatro esquinas, o uno arriba y otro abajo (la cabecera
  // de detalle va recta arriba y redondeada abajo).
  radius: number | { top: number; bottom: number };
  // Sin sombra (un boton deshabilitado, una notificacion leida), la caja queda
  // igual pero plana.
  visible?: boolean;
  color?: string;
  style?: StyleProp<ViewStyle>;
};

export function HardShadow({ children, radius, visible = true, color = AppColors.ink, style }: Props) {
  return (
    <View style={style}>
      {visible ? (
        <View
          testID={HardShadow.key}
          pointerEvents="none"
          style={[styles.shadow, cornersOf(radius), { backgroundColor: color }]}
        />
      ) : null}
      {children}
    </View>
  );
}

HardShadow.key = "HardShadow";

function cornersOf(radius: Props["radius"]): ViewStyle {
  if (typeof radius === "number") return { borderRadius: radius };
  return {
    borderTopLeftRadius: radius.top,
    borderTopRightRadius: radius.top,
    borderBottomLeftRadius: radius.bottom,
    borderBottomRightRadius: radius.bottom,
  };
}

const styles = StyleSheet.create({
  shadow: {
    position: "absolute",
    top: AppTokens.shadowOffset,
    left: AppTokens.shadowOffset,
    right: -AppTokens.shadowOffset,
    bottom: -AppTokens.shadowOffset,
  },
});
