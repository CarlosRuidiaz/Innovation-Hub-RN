import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Image } from "expo-image";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { HardShadow } from "@/src/core/components/HardShadow";
import { SectionTitle } from "@/src/core/components/SectionTitle";
import { Prototype } from "@/src/features/showcase/domain/entities/Prototype";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

// «Prototipos publicados» del detalle (Figma, EcoHogar; decisiones de
// producto, seccion 2): solo lectura. Una fila de tarjetas con la primera
// captura, el nombre y la descripcion; tocar una lleva a la vitrina.
export function PublishedPrototypes({ prototypes, onOpen }: { prototypes: Prototype[]; onOpen: () => void }) {
  if (prototypes.length === 0) return null;
  return (
    <View testID={PublishedPrototypes.key} style={styles.section}>
      <SectionTitle icon="lightbulb-outline" title="Prototipos publicados" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {prototypes.map((p, i) => (
          <HardShadow key={p.id ?? `${i}`} radius={AppTokens.dashedRadius}>
            <Pressable
              testID={PublishedPrototypes.tileKey(p.id ?? `${i}`)}
              accessibilityRole="button"
              accessibilityLabel={`Ver el prototipo ${p.name}`}
              onPress={onOpen}
              style={styles.tile}
            >
              <View style={styles.image}>
                {p.imageUris[0] ? (
                  <Image source={{ uri: p.imageUris[0] }} contentFit="cover" style={StyleSheet.absoluteFill} />
                ) : (
                  <MaterialIcons name="lightbulb-outline" size={AppTokens.iconSize} color={AppColors.accent} />
                )}
              </View>
              <View style={styles.body}>
                <Text style={AppTypography.itemTitle} numberOfLines={2}>
                  {p.name}
                </Text>
                <Text style={AppTypography.bodySmall} numberOfLines={2}>
                  {p.description}
                </Text>
              </View>
            </Pressable>
          </HardShadow>
        ))}
      </ScrollView>
    </View>
  );
}

PublishedPrototypes.key = "PublishedPrototypes";
PublishedPrototypes.tileKey = (id: string) => `PublishedPrototypes.${id}`;

const styles = StyleSheet.create({
  section: { gap: AppTokens.gapS },
  // La sombra dura sale 3 a la derecha y abajo: se le deja lugar.
  row: { gap: AppTokens.gapM, paddingRight: AppTokens.shadowOffset, paddingBottom: AppTokens.shadowOffset },
  tile: {
    width: AppTokens.prototypeTileWidth,
    overflow: "hidden",
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    borderRadius: AppTokens.dashedRadius,
  },
  image: {
    height: AppTokens.prototypeTileImageHeight,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AppColors.lavender,
  },
  body: { padding: AppTokens.gapS, gap: AppTokens.gapXs },
});
