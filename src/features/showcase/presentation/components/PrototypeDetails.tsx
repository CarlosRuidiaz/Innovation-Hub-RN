import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { SectionTitle } from "@/src/core/components/SectionTitle";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { PrototypeDetails as Details } from "../../domain/entities/Prototype";

// «Detalles del prototipo» (Figma, «Prototipo · Objetos compostables» y «Ver
// colores»): tamaño, colores, materiales, caracteristicas y archivo. Solo se
// muestra lo que el prototipo trae. Los colores enseñan cuatro circulos y «Ver
// más ›» despliega la paleta completa.
export function PrototypeDetails({ details }: { details: Details }) {
  const [showAll, setShowAll] = useState(false);
  const preview = details.colors.slice(0, AppTokens.colorPreviewCount);

  return (
    <View style={styles.section} testID={PrototypeDetails.key}>
      <SectionTitle icon="description" title="Detalles del prototipo" />
      {details.size ? <Item label="Tamaño propuesto" value={details.size} /> : null}
      {details.colors.length > 0 ? (
        <View style={styles.item}>
          <Text style={styles.label}>Colores propuestos</Text>
          <View style={styles.colorRow}>
            <View style={styles.swatches}>
              {preview.map((color, i) => (
                <Swatch key={`${color}-${i}`} color={color} size={AppTokens.colorSwatchSize} />
              ))}
            </View>
            <Pressable
              testID={PrototypeDetails.toggleKey}
              accessibilityRole="button"
              hitSlop={AppTokens.gapS}
              onPress={() => setShowAll((v) => !v)}
            >
              <Text style={styles.link}>{showAll ? "Ver menos ‹" : "Ver más ›"}</Text>
            </Pressable>
          </View>
          {showAll ? (
            <View style={styles.palette} testID={PrototypeDetails.paletteKey}>
              {details.colors.map((color, i) => (
                <Swatch key={`${color}-${i}`} color={color} size={AppTokens.colorSwatchSizeLarge} />
              ))}
            </View>
          ) : null}
        </View>
      ) : null}
      {details.materials ? <Item label="Materiales" value={details.materials} /> : null}
      {details.features ? <Item label="Características" value={details.features} /> : null}
      {details.fileName ? <Item label="Archivo" value={`1 archivo subido · ${details.fileName}`} /> : null}
    </View>
  );
}

PrototypeDetails.key = "PrototypeDetails";
PrototypeDetails.toggleKey = "PrototypeDetails.colors";
PrototypeDetails.paletteKey = "PrototypeDetails.palette";

function Item({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.item}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

function Swatch({ color, size }: { color: string; size: number }) {
  return (
    <View
      accessibilityLabel={`Color ${color}`}
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }}
    />
  );
}

const styles = StyleSheet.create({
  section: { gap: AppTokens.gapM },
  item: { gap: AppTokens.hairGap },
  label: AppTypography.labelLarge,
  value: { ...AppTypography.bodyMedium, color: AppColors.muted },
  colorRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  swatches: { flexDirection: "row", gap: AppTokens.gapS },
  link: { ...AppTypography.labelLarge, color: AppColors.accent },
  palette: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: AppTokens.gapS + AppTokens.hairGap,
    padding: AppTokens.gapM,
    marginTop: AppTokens.gapXs,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.chipBorderWidth,
    borderRadius: AppTokens.colorPaletteRadius,
  },
});
