import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { RouteProp, StackActions, useNavigation, useRoute } from "@react-navigation/native";
import { Image } from "expo-image";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BackButton } from "@/src/core/components/BackButton";
import { PrimaryButton } from "@/src/core/components/Buttons";
import { Checkbox } from "@/src/core/components/Checkbox";
import { TextField } from "@/src/core/components/TextField";
import { useSnackbar } from "@/src/core/feedback/SnackbarProvider";
import { pickImages } from "@/src/core/media/pickImages";
import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppFonts, AppTokens, AppTypography } from "@/src/theme/tokens";
import { FEEDBACK_CRITERIA, FeedbackCriterion } from "../../domain/entities/Prototype";
import { usePublishPrototypeViewModel } from "../viewmodels/usePublishPrototypeViewModel";

// Lo que se le pregunta a la comunidad por cada criterio, como en Figma.
export const CRITERION_TEXTS: Record<FeedbackCriterion, { label: string; hint: string }> = {
  usability: { label: "Usabilidad", hint: "¿Es fácil de usar?" },
  visualDesign: { label: "Diseño visual", hint: "¿Se ve claro y atractivo?" },
  innovation: { label: "Innovación", hint: "¿Aporta algo nuevo?" },
  feasibility: { label: "Factibilidad técnica", hint: "¿Se puede construir así?" },
};

// «Publicar prototipo» (Figma, «NEGRO · Tarea 7 · Publicar prototipo»), la
// pantalla propia que separa lo interno (tablero) de lo publico (vitrina):
// nombre, descripcion, capturas, enlace opcional y que retroalimentacion se
// busca. «Publicar en la vitrina» lleva a la pagina del prototipo. Se abre
// desde «Herramientas del equipo» del workspace (T09).
export default function PublishPrototypeScreen() {
  const { project } = useRoute<RouteProp<RootStackParamList, "PublishPrototype">>().params;
  const navigation = useNavigation();
  const snackbar = useSnackbar();
  const insets = useSafeAreaInsets();
  const vm = usePublishPrototypeViewModel(project);
  const { draft, edit, errors } = vm;

  const publish = async () => {
    const saved = await vm.publish();
    if (saved != null) {
      snackbar("Tu prototipo ya está en la vitrina.");
      // Como en Figma: la pagina del prototipo toma el lugar del formulario.
      navigation.dispatch(StackActions.replace("PrototypeDetail", { project }));
    }
  };

  // La galeria del telefono, la misma de Publicar avance (T09).
  const addImages = async () => {
    try {
      vm.addImages(await pickImages());
    } catch {
      snackbar("No pudimos abrir tus fotos.");
    }
  };

  return (
    <View style={styles.screen} testID={PublishPrototypeScreen.key}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + AppTokens.gapL }]} keyboardShouldPersistTaps="handled">
        <View style={styles.back}>
          <BackButton round />
        </View>
        <Text accessibilityRole="header" style={styles.title}>
          Publicar prototipo
        </Text>

        <TextField
          testID={PublishPrototypeScreen.nameKey}
          label="Nombre del prototipo"
          placeholder="Ej: Prototipo navegable de reservas"
          value={draft.name}
          onChangeText={(name) => edit({ name })}
          error={errors.name}
        />
        <TextField
          testID={PublishPrototypeScreen.descriptionKey}
          label="Descripción"
          placeholder="Cuenta qué hace el prototipo y qué quieres validar"
          value={draft.description}
          onChangeText={(description) => edit({ description })}
          multiline
          numberOfLines={3}
          error={errors.description}
        />

        <View style={styles.group}>
          <Text style={styles.label}>Imágenes</Text>
          {vm.imageUris.length > 0 ? (
            <View style={styles.thumbs}>
              {vm.imageUris.map((uri) => (
                <View key={uri} style={styles.thumb}>
                  <Image source={{ uri }} contentFit="cover" style={StyleSheet.absoluteFill} />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Quitar captura"
                    onPress={() => vm.removeImage(uri)}
                    style={styles.remove}
                  >
                    <MaterialIcons name="close" size={AppTokens.closeIconSize} color={AppColors.ink} />
                  </Pressable>
                </View>
              ))}
            </View>
          ) : null}
          <Pressable
            testID={PublishPrototypeScreen.imagesKey}
            accessibilityRole="button"
            onPress={addImages}
            style={styles.upload}
          >
            <MaterialIcons name="image" size={AppTokens.iconSizeSmall} color={AppColors.muted} />
            <Text style={styles.uploadText}>Añadir capturas del prototipo</Text>
          </Pressable>
        </View>

        <View style={styles.group}>
          <View>
            <Text style={styles.label}>Enlace al prototipo</Text>
            <Text style={styles.hint}>Opcional</Text>
          </View>
          <TextField
            testID={PublishPrototypeScreen.linkKey}
            label=""
            placeholder="https://..."
            value={draft.link}
            onChangeText={(link) => edit({ link })}
            keyboardType="url"
            autoCapitalize="none"
            error={errors.link}
          />
        </View>

        <View style={styles.group}>
          <View>
            <Text style={styles.label}>¿Qué retroalimentación buscas?</Text>
            <Text style={styles.hint}>Elige qué quieres que la comunidad evalúe.</Text>
          </View>
          {FEEDBACK_CRITERIA.map((criterion, i) => (
            <View key={criterion} style={[styles.criterion, i > 0 ? styles.criterionDivider : null]}>
              <Checkbox
                checked={draft.feedbackWanted.includes(criterion)}
                onChange={() => vm.toggleCriterion(criterion)}
                testID={PublishPrototypeScreen.criterionKey(criterion)}
              />
              <View style={styles.criterionTexts}>
                <Text style={styles.label}>{CRITERION_TEXTS[criterion].label}</Text>
                <Text style={styles.criterionHint}>{CRITERION_TEXTS[criterion].hint}</Text>
              </View>
            </View>
          ))}
          {errors.feedbackWanted ? <Text style={styles.error}>{errors.feedbackWanted}</Text> : null}
        </View>
        {vm.error.length > 0 ? <Text style={styles.error}>{vm.error}</Text> : null}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: AppTokens.gapL + insets.bottom }]}>
        <PrimaryButton
          testID={PublishPrototypeScreen.publishKey}
          label="Publicar en la vitrina"
          loading={vm.isPublishing}
          onPress={publish}
        />
      </View>
    </View>
  );
}

PublishPrototypeScreen.key = "PublishPrototypePage";
PublishPrototypeScreen.nameKey = "PublishPrototypePage.name";
PublishPrototypeScreen.descriptionKey = "PublishPrototypePage.description";
PublishPrototypeScreen.imagesKey = "PublishPrototypePage.images";
PublishPrototypeScreen.linkKey = "PublishPrototypePage.link";
PublishPrototypeScreen.criterionKey = (c: FeedbackCriterion) => `PublishPrototypePage.criterion.${c}`;
PublishPrototypeScreen.publishKey = "PublishPrototypePage.publish";

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  scroll: { paddingHorizontal: AppTokens.screenPadding, paddingBottom: AppTokens.gapXl, gap: AppTokens.gapL },
  back: { alignSelf: "flex-start" },
  title: AppTypography.screenTitle,
  group: { gap: AppTokens.gapS },
  label: AppTypography.labelLarge,
  hint: { ...AppTypography.small, fontFamily: AppFonts.body },
  thumbs: { flexDirection: "row", flexWrap: "wrap", gap: AppTokens.gapS },
  thumb: {
    width: AppTokens.uploadThumbSize,
    height: AppTokens.uploadThumbSize,
    overflow: "hidden",
    borderColor: AppColors.ink,
    borderWidth: AppTokens.chipBorderWidth,
    borderRadius: AppTokens.prototypeThumbRadius,
  },
  remove: {
    position: "absolute",
    top: AppTokens.gapXs,
    right: AppTokens.gapXs,
    backgroundColor: AppColors.surface,
    borderRadius: AppTokens.pillRadius,
  },
  upload: {
    height: AppTokens.uploadBoxHeight,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: AppTokens.gapS,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.muted,
    borderWidth: AppTokens.borderWidth,
    borderStyle: "dashed",
    borderRadius: AppTokens.fieldRadius,
  },
  uploadText: AppTypography.bodySmall,
  criterion: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapM, paddingVertical: AppTokens.gapM },
  criterionDivider: { borderTopWidth: AppTokens.hairline, borderTopColor: AppColors.divider },
  criterionTexts: { flex: 1, gap: AppTokens.hairGap },
  criterionHint: { ...AppTypography.small, fontFamily: AppFonts.body },
  error: { ...AppTypography.bodySmall, color: AppColors.orange },
  footer: {
    backgroundColor: AppColors.surface,
    borderTopWidth: AppTokens.hairline,
    borderTopColor: AppColors.divider,
    paddingHorizontal: AppTokens.screenPadding,
    paddingTop: AppTokens.gapL,
  },
});
