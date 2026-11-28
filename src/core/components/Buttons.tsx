import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";

import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { HardShadow } from "./HardShadow";

// Los dos botones de la app en el estilo KORA (guia de estilo, seccion 3):
// - el principal es una pildora `primary` con texto blanco;
// - el secundario es una pildora blanca con texto `primary`.
// Los dos con borde de tinta de 1.5, 50 de alto y sombra dura 3 · 3. Apagados
// se ven grises y sin sombra.

type IconName = React.ComponentProps<typeof MaterialIcons>["name"];

type Props = {
  label: string;
  onPress?: () => void;
  // Sin `onPress`, o con `disabled`, el boton se ve apagado y no responde,
  // como un `onPressed: null` de Flutter.
  disabled?: boolean;
  loading?: boolean;
  icon?: IconName;
  testID?: string;
  // Va a la vista de afuera: margenes, `flex`, `alignSelf`.
  style?: StyleProp<ViewStyle>;
};

export function PrimaryButton(props: Props) {
  return <AppButton {...props} variant="primary" />;
}

// `color` cambia el texto y el borde, como el `foregroundColor` y el `side` que
// le pone Flutter a un `OutlinedButton` («Salir del proyecto»). Sin ella, el
// texto es `primary` y el borde, tinta.
export function SecondaryButton({ color, ...props }: Props & { color?: string }) {
  return <AppButton {...props} variant="secondary" tint={color} />;
}

function AppButton({
  label,
  onPress,
  disabled,
  loading,
  icon,
  testID,
  style,
  variant,
  tint,
}: Props & { variant: "primary" | "secondary"; tint?: string }) {
  const off = disabled || loading || !onPress;
  const primary = variant === "primary";
  const background = off && primary ? AppColors.disabledBackground : primary ? AppColors.primary : AppColors.surface;
  const color = off ? AppColors.disabledText : primary ? AppColors.white : (tint ?? AppColors.primary);
  const border = !primary && !off && tint ? { borderColor: tint } : null;

  return (
    <HardShadow radius={AppTokens.pillRadius} visible={!off} style={style}>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityState={{ disabled: off, busy: loading }}
        disabled={off}
        onPress={onPress}
        style={[styles.button, { backgroundColor: background }, border]}
      >
        <View style={styles.content}>
          {loading ? <ActivityIndicator size="small" color={color} /> : null}
          {!loading && icon ? <MaterialIcons name={icon} size={AppTokens.buttonIconSize} color={color} /> : null}
          <Text style={[styles.label, { color }]}>{label}</Text>
        </View>
      </Pressable>
    </HardShadow>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: AppTokens.buttonHeight,
    borderWidth: AppTokens.borderWidth,
    borderColor: AppColors.ink,
    borderRadius: AppTokens.pillRadius,
    justifyContent: "center",
    paddingHorizontal: AppTokens.buttonPaddingH,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: AppTokens.gapS,
  },
  label: { ...AppTypography.button, textAlign: "center" },
});
