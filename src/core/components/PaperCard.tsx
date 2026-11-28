import React from "react";
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from "react-native";

import { AppColors, AppTokens } from "@/src/theme/tokens";
import { HardShadow } from "./HardShadow";

// La tarjeta de KORA (guia de estilo, seccion 3): fondo blanco, borde de tinta
// de 1.5, radio 20 y sombra dura 3 · 3 sin difuminado. Reemplaza a
// `lib/core/widgets/paper_card.dart`; conserva el nombre para no tocar las
// pantallas que la usan.
//
// Regla de KORA: nada de cajas con borde dentro de cajas con borde. Si un
// contenedor agrupa tarjetas, va sin `PaperCard`.
type Props = {
  children: React.ReactNode;
  onPress?: () => void;
  // Por omision: 16 a la izquierda, 16 + 3 a la derecha y 12 + 3 abajo, para
  // que la sombra no se corte contra el borde.
  margin?: StyleProp<ViewStyle>;
  padding?: number;
  borderColor?: string;
  background?: string;
  testID?: string;
  accessibilityLabel?: string;
};

export function PaperCard({
  children,
  onPress,
  margin,
  padding = AppTokens.gapL,
  borderColor = AppColors.ink,
  background = AppColors.surface,
  testID,
  accessibilityLabel,
}: Props) {
  const body = (
    <View style={[styles.body, { padding, borderColor, backgroundColor: background }]}>{children}</View>
  );

  return (
    <View style={[styles.margin, margin]}>
      {/* La sombra toma el color del borde, como en Flutter: una tarjeta con
          borde gris («Postulación no aceptada») tiene la sombra gris. */}
      <HardShadow radius={AppTokens.cardRadius} color={borderColor}>
        {onPress ? (
          <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress}>
            {body}
          </Pressable>
        ) : (
          <View testID={testID}>{body}</View>
        )}
      </HardShadow>
    </View>
  );
}

const styles = StyleSheet.create({
  margin: {
    marginLeft: AppTokens.gapL,
    marginRight: AppTokens.gapL + AppTokens.shadowOffset,
    marginBottom: AppTokens.gapM + AppTokens.shadowOffset,
  },
  body: {
    borderWidth: AppTokens.borderWidth,
    borderRadius: AppTokens.cardRadius,
  },
});
