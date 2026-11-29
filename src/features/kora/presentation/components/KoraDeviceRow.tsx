import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { KoraDevice } from "../../domain/entities/KoraDevice";

type Props = {
  device: KoraDevice;
  onConnect: () => void;
  // Sin el, la fila no tiene el boton de informacion.
  onInfo?: () => void;
};

// Un dispositivo de «Mis dispositivos»: la marca si esta conectado, el nombre,
// conectar y su informacion. Tocar el nombre tambien conecta.
export function KoraDeviceRow({ device, onConnect, onInfo }: Props) {
  const status = device.connected ? `${device.name}, conectado` : `Conectar ${device.name}`;
  return (
    <View style={styles.row}>
      <Pressable
        testID={KoraDeviceRow.keyFor(device.id)}
        accessibilityRole="button"
        accessibilityLabel={status}
        accessibilityState={{ selected: device.connected, disabled: device.connected }}
        disabled={device.connected}
        onPress={onConnect}
        style={styles.main}
      >
        {device.connected ? <MaterialIcons name="check" size={AppTokens.iconSizeSmall} color={AppColors.primary} /> : null}
        <Text style={styles.name}>{device.name}</Text>
        <MaterialIcons
          name={device.kind === "touch" ? "radio-button-checked" : "edit"}
          size={AppTokens.iconSize}
          color={AppColors.accent}
        />
      </Pressable>
      {onInfo ? (
        <Pressable
          testID={KoraDeviceRow.infoKeyFor(device.id)}
          accessibilityRole="button"
          accessibilityLabel={`Información de ${device.name}`}
          hitSlop={AppTokens.gapS}
          onPress={onInfo}
        >
          <MaterialIcons name="info-outline" size={AppTokens.iconSize} color={AppColors.accent} />
        </Pressable>
      ) : null}
    </View>
  );
}

KoraDeviceRow.keyFor = (id: string) => `KoraDevice-${id}`;
KoraDeviceRow.infoKeyFor = (id: string) => `KoraDeviceInfo-${id}`;

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapM },
  main: { flex: 1, flexDirection: "row", alignItems: "center", gap: AppTokens.gapS, minHeight: AppTokens.fieldHeight },
  name: { ...AppTypography.bodyLarge, color: AppColors.muted, flex: 1 },
});
