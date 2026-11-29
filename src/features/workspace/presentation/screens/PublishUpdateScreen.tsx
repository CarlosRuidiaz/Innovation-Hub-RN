import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PrimaryButton } from "@/src/core/components/Buttons";
import { Checkbox } from "@/src/core/components/Checkbox";
import { FooterBar } from "@/src/core/components/FooterBar";
import { ScreenHeader } from "@/src/core/components/ScreenHeader";
import { TextField } from "@/src/core/components/TextField";
import { useSnackbar } from "@/src/core/feedback/SnackbarProvider";
import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { ProgressUpdate } from "../../domain/entities/ProgressUpdate";
import { Thumbnail } from "../components/Thumbnail";
import { dateOf } from "../format";
import { pickImages } from "@/src/core/media/pickImages";
import { useSaveImages } from "../viewmodels/useGalleryViewModel";
import { useWorkspaceViewModel } from "../viewmodels/useWorkspaceViewModel";

// Publicar un avance: `publish_update_page.dart`. Titulo, descripcion, un
// enlace de video opcional, fotos locales y el hito que este avance cumple.
//
// En Flutter compartia el controlador con el espacio de trabajo. Aqui abre el
// suyo con el mismo proyecto (para saber quien publica y que hitos quedan), y
// el espacio de trabajo vuelve a pedir sus datos al volver.
export default function PublishUpdateScreen() {
  const { project } = useRoute<RouteProp<RootStackParamList, "PublishUpdate">>().params;
  const navigation = useNavigation();
  const vm = useWorkspaceViewModel();
  const saveImages = useSaveImages();
  const snackbar = useSnackbar();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [video, setVideo] = useState("");
  const [milestoneId, setMilestoneId] = useState<string | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const addImages = async () => {
    try {
      const picked = await pickImages();
      setImages((prev) => [...new Set([...prev, ...picked])]);
    } catch {
      snackbar("No pudimos abrir tus fotos.");
    }
  };

  // Un toque mientras se publica no publica dos veces.
  const publishing = useRef(false);

  const { open } = vm;
  useEffect(() => {
    open(project);
  }, [open, project]);

  const publish = async () => {
    const t = title.trim();
    const d = description.trim();
    if (t.length === 0 || d.length === 0 || publishing.current) return;

    const v = video.trim();
    publishing.current = true;
    let created: ProgressUpdate | null;
    try {
      created = await vm.publishUpdate({ title: t, description: d, videoUrl: v.length === 0 ? null : v, milestoneId });
    } catch {
      // La pantalla se queda como esta, con lo escrito, para reintentar.
      publishing.current = false;
      snackbar("No pudimos publicar el avance. Inténtalo de nuevo.");
      return;
    }
    if (created != null && images.length > 0) {
      try {
        await saveImages(created, images);
      } catch {
        // El avance ya quedo publicado: se avisa y se sigue.
        snackbar("El avance se publicó, pero no se guardaron sus fotos.");
      }
    }
    publishing.current = false;
    // Vuelve a la pestaña de avances, que es donde estaba el boton.
    navigation.goBack();
  };

  const pending = vm.pendingMilestones;

  return (
    <SafeAreaView edges={["top"]} testID={PublishUpdateScreen.key} style={styles.screen}>
      <ScrollView keyboardShouldPersistTaps="handled">
        <ScreenHeader title="Publicar avance" />
        <View style={styles.form}>
          <TextField
            testID={PublishUpdateScreen.titleFieldKey}
            label="Título del avance"
            placeholder="Segunda prueba en el bloque K"
            value={title}
            onChangeText={setTitle}
          />
          <TextField
            testID={PublishUpdateScreen.descriptionFieldKey}
            label="Descripción"
            placeholder="Cuenta qué lograron y qué aprendieron en esta etapa."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
          />
          <View style={styles.group}>
            <Text style={AppTypography.labelLarge}>Imágenes</Text>
            <View style={styles.dropzone}>
              {images.map((uri, i) => (
                <Pressable
                  key={uri}
                  testID={PublishUpdateScreen.imageKey(i)}
                  accessibilityRole="button"
                  accessibilityLabel="Quitar la foto"
                  onPress={() => setImages((prev) => prev.filter((u) => u !== uri))}
                >
                  <Thumbnail uri={uri} />
                </Pressable>
              ))}
              <Pressable
                testID={PublishUpdateScreen.addImagesKey}
                accessibilityRole="button"
                accessibilityLabel="Agregar fotos"
                onPress={addImages}
                style={styles.addPhoto}
              >
                <MaterialIcons name="add" size={AppTokens.iconSizeSmall} color={AppColors.accent} />
              </Pressable>
            </View>
            <Text style={AppTypography.bodySmall}>
              {images.length === 0
                ? "Por ahora las fotos se guardan solo en este dispositivo."
                : "Toca una foto para quitarla. Se guardan solo en este dispositivo."}
            </Text>
          </View>
          <TextField
            testID={PublishUpdateScreen.videoFieldKey}
            label="Enlace de video (opcional)"
            placeholder="https://..."
            value={video}
            onChangeText={setVideo}
            autoCapitalize="none"
            keyboardType="url"
          />
          <View>
            <Text style={AppTypography.labelLarge}>¿Este avance cumple un hito?</Text>
            <Text style={AppTypography.bodySmall}>Opcional · no todos los avances cumplen un hito</Text>
            {!vm.hasData ? (
              <ActivityIndicator style={styles.loading} color={AppColors.primary} />
            ) : pending.length === 0 ? (
              <Text style={styles.none}>No hay hitos pendientes por cumplir.</Text>
            ) : (
              pending.map((m) => (
                <View key={m.id ?? m.title} style={styles.milestone}>
                  {/* Solo uno: marcar otro reemplaza al anterior. */}
                  <Checkbox
                    testID={PublishUpdateScreen.milestoneKey(m.id ?? "")}
                    checked={milestoneId != null && milestoneId === m.id}
                    onChange={(checked) => setMilestoneId(checked ? m.id : null)}
                  />
                  <View style={styles.flex}>
                    <Text style={AppTypography.itemTitle}>{m.title}</Text>
                    <Text style={AppTypography.bodySmall}>{dateOf(m.dueDate)}</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>
      <FooterBar>
        {/* Apagado mientras no se sabe quien publica: sin eso el avance no se guardaria. */}
        <PrimaryButton
          testID={PublishUpdateScreen.submitKey}
          label="Publicar avance"
          disabled={!vm.hasData}
          onPress={publish}
        />
      </FooterBar>
    </SafeAreaView>
  );
}

PublishUpdateScreen.key = "PublishUpdatePage";
PublishUpdateScreen.titleFieldKey = "PublishUpdatePage.title";
PublishUpdateScreen.descriptionFieldKey = "PublishUpdatePage.description";
PublishUpdateScreen.videoFieldKey = "PublishUpdatePage.video";
PublishUpdateScreen.addImagesKey = "PublishUpdatePage.images.add";
PublishUpdateScreen.imageKey = (index: number) => `PublishUpdatePage.image.${index}`;
PublishUpdateScreen.milestoneKey = (id: string) => `PublishUpdatePage.milestone.${id}`;
PublishUpdateScreen.submitKey = "PublishUpdatePage.submit";

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: AppColors.background },
  form: { paddingHorizontal: AppTokens.screenPadding, paddingBottom: AppTokens.gapXl, gap: AppTokens.gapL },
  group: { gap: AppTokens.gapS },
  dropzone: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-start",
    gap: AppTokens.gapM,
    minHeight: AppTokens.textAreaHeight,
    padding: AppTokens.gapS,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.muted,
    borderWidth: AppTokens.borderWidth,
    borderStyle: "dashed",
    borderRadius: AppTokens.dashedRadius,
  },
  addPhoto: {
    width: AppTokens.thumbnailSize,
    height: AppTokens.addPhotoHeight,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AppColors.lavender,
    borderColor: AppColors.muted,
    borderWidth: AppTokens.borderWidth,
    borderStyle: "dashed",
    borderRadius: AppTokens.dashedRadius,
  },
  loading: { alignSelf: "flex-start", marginTop: AppTokens.gapM },
  none: { ...AppTypography.bodySmall, marginTop: AppTokens.gapS },
  milestone: {
    flexDirection: "row",
    alignItems: "center",
    gap: AppTokens.gapM,
    paddingVertical: AppTokens.gapM,
    borderBottomWidth: AppTokens.hairline,
    borderBottomColor: AppColors.divider,
  },
});
