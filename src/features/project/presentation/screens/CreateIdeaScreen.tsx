import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React, { useEffect, useRef, useState } from "react";
import { LayoutChangeEvent, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BottomSheet } from "@/src/core/components/BottomSheet";
import { PrimaryButton, SecondaryButton } from "@/src/core/components/Buttons";
import { SelectableChip } from "@/src/core/components/Pill";
import { ScreenHeader } from "@/src/core/components/ScreenHeader";
import { stageLabelOf } from "@/src/core/components/StageChip";
import { TextField } from "@/src/core/components/TextField";
import { InnovationTypeKey, innovationTypes, skills as skillsCatalog } from "@/src/core/catalogs";
import { useSnackbar } from "@/src/core/feedback/SnackbarProvider";
import { errorMessage } from "@/src/core/roble/errorMessage";
import { useProfile } from "@/src/features/profile/presentation/context/ProfileContext";
import { newProject } from "@/src/features/project/domain/entities/Project";
import { PROJECT_STAGES, ProjectStage } from "@/src/features/project/domain/entities/ProjectStage";
import { InnovationTypeChip } from "@/src/features/project/presentation/components/InnovationTypeChip";
import { useProjects } from "@/src/features/project/presentation/context/ProjectsContext";
import { IdeaDraft, useIdeaDraft } from "@/src/features/project/presentation/viewmodels/useIdeaDraft";
import { useSaveIdeaPhotos } from "@/src/features/project/presentation/viewmodels/useSaveIdeaPhotos";
import { Thumbnail } from "@/src/features/workspace/presentation/components/Thumbnail";
import { pickImages } from "@/src/core/media/pickImages";
import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

// Seis de Flutter y, con Kora, el tipo de innovacion.
// Los campos que llena quien publica. El programa sale del perfil y no cuenta:
// con el formulario vacio decia «1 de 7» (pruebas contra Roble, 2026-11-29).
const REQUIRED_FIELDS = 6;
type RequiredField = "title" | "type" | "problem" | "description" | "skills" | "stage";
// En el orden de la pantalla: el nombre para el resumen y el mensaje del campo.
const MISSING: readonly { key: RequiredField; name: string; message: string }[] = [
  { key: "title", name: "título", message: "Escribe el título del proyecto" },
  { key: "type", name: "tipo de innovación", message: "Elige el tipo de innovación" },
  { key: "problem", name: "problema", message: "Escribe el problema a resolver" },
  { key: "description", name: "descripción", message: "Escribe la descripción" },
  { key: "skills", name: "habilidades", message: "Agrega al menos una habilidad" },
  { key: "stage", name: "etapa", message: "Elige la etapa actual" },
];
// El lider ya es uno: el equipo minimo es de dos.
const MIN_MEMBERS = 2;

const longDate = (d: Date) => d.toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });

// Crear una idea de proyecto (Figma, «Tarea 4 · Crear idea» y «fotos
// añadidas»). Reemplaza a `create_idea_page.dart`.
//
// El programa y el lider salen del perfil de la sesion, como en Flutter. Las
// habilidades se eligen de la lista unica en una hoja («+ Agregar habilidad»),
// y las fotos quedan en la Galeria del proyecto: Roble no guarda archivos, asi
// que viven en el dispositivo de quien las eligio. «Guardar borrador» deja lo
// escrito en el dispositivo y el formulario lo recupera al volver.
export default function CreateIdeaScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const { profile } = useProfile();
  const { createProject } = useProjects();
  const snackbar = useSnackbar();
  const draft = useIdeaDraft(profile?.id);
  const savePhotos = useSaveIdeaPhotos();

  const [title, setTitle] = useState("");
  const [innovationType, setInnovationType] = useState<InnovationTypeKey | null>(null);
  const [problem, setProblem] = useState("");
  const [description, setDescription] = useState("");
  const [selectedStage, setSelectedStage] = useState<ProjectStage | null>(null);
  const [maxMembers, setMaxMembers] = useState(MIN_MEMBERS);
  const [skillsWanted, setSkillsWanted] = useState<string[]>([]);
  const [photos, setPhotos] = useState<string[]>([]);
  const [showSkills, setShowSkills] = useState(false);
  // Mientras la peticion esta en vuelo el boton se apaga: un segundo toque con
  // la red lenta crearia la misma idea dos veces.
  const [publishing, setPublishing] = useState(false);
  const [createdAt] = useState(() => new Date());

  // Un borrador guardado vuelve a llenar el formulario.
  useEffect(() => {
    let alive = true;
    draft.load().then((saved) => {
      if (!alive || saved == null) return;
      setTitle(saved.title);
      setInnovationType(saved.innovationType);
      setProblem(saved.problem);
      setDescription(saved.description);
      setSelectedStage(saved.stage);
      setMaxMembers(Math.max(saved.maxMembers, MIN_MEMBERS));
      setSkillsWanted(saved.skillsWanted);
      setPhotos(saved.photos);
    });
    return () => {
      alive = false;
    };
  }, [draft]);

  const filled: Record<RequiredField, boolean> = {
    title: !!title.trim(),
    type: innovationType != null,
    problem: !!problem.trim(),
    description: !!description.trim(),
    skills: skillsWanted.length > 0,
    stage: selectedStage != null,
  };
  const missing = MISSING.filter((f) => !filled[f.key]);
  const completed = REQUIRED_FIELDS - missing.length;
  // Los errores salen al intentar publicar, y cada uno se va al llenar su campo.
  const [attempted, setAttempted] = useState(false);
  const errorOf = (key: RequiredField) => (attempted ? missing.find((f) => f.key === key)?.message : undefined);

  // La altura de cada campo, para llevar la vista al primero que falta. Los de
  // «Lo esencial» se miden dentro de su grupo.
  const scroll = useRef<ScrollView>(null);
  const essentialsY = useRef(0);
  const fieldY = useRef<Partial<Record<RequiredField, number>>>({});
  function measure(key: RequiredField, e: LayoutChangeEvent) {
    fieldY.current[key] = e.nativeEvent.layout.y;
  }
  function scrollTo(key: RequiredField) {
    const base = key === "skills" || key === "stage" ? 0 : essentialsY.current;
    const y = base + (fieldY.current[key] ?? 0) - AppTokens.gapM;
    scroll.current?.scrollTo({ y: Math.max(0, y), animated: true });
  }

  const toggle = (setList: React.Dispatch<React.SetStateAction<string[]>>, value: string) =>
    setList((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));

  const notify = (message: string) => snackbar(message, { title: "Publicar idea" });

  async function addPhotos() {
    let uris: string[];
    try {
      uris = await pickImages();
    } catch {
      snackbar("No pudimos abrir tus fotos.");
      return;
    }
    if (uris.length === 0) return;
    setPhotos((prev) => [...prev, ...uris.filter((u) => !prev.includes(u))]);
    snackbar(uris.length === 1 ? "1 imagen añadida" : `${uris.length} imágenes añadidas`);
  }

  async function saveDraft() {
    const current: IdeaDraft = {
      title,
      innovationType,
      problem,
      description,
      stage: selectedStage,
      maxMembers,
      skillsWanted,
      // Los tags ya no se piden (2026-11-29): casi no se veian y no se filtran.
      tags: [],
      photos,
    };
    try {
      await draft.save(current);
      snackbar("Guardamos tu borrador en este dispositivo.", { title: "Borrador" });
    } catch {
      snackbar("No pudimos guardar el borrador.", { title: "Borrador" });
    }
  }

  async function publish() {
    if (publishing) return;
    if (missing.length > 0 || selectedStage == null || innovationType == null) {
      setAttempted(true);
      if (missing[0]) scrollTo(missing[0].key);
      return;
    }
    // Sin un id de perfil la idea naceria sin lider.
    if (!profile?.id) {
      notify("No encontramos tu perfil. Vuelve a entrar e inténtalo de nuevo.");
      return;
    }
    setPublishing(true);
    try {
      const created = await createProject(
        newProject({
          title: title.trim(),
          problem: problem.trim(),
          description: description.trim(),
          stage: selectedStage,
          academicProgram: profile.academicProgram,
          currentMembers: 1,
          maxMembers,
          skillsWanted: [...skillsWanted],
          tags: [],
          leaderId: profile.id,
          innovationType,
        }),
      );
      // La idea quedo publicada aunque su tipo o sus fotos no se hayan
      // guardado: se avisa y se sigue.
      if (created.innovationType == null) notify("La idea se publicó, pero no se guardó su tipo.");
      if (photos.length > 0 && created.id) {
        try {
          await savePhotos(created.id, created.title, photos);
        } catch {
          notify("La idea se publicó, pero no se guardaron sus fotos.");
        }
      }
      await draft.clear().catch(() => undefined);
      // `Get.offAndToNamed` de Flutter: la idea publicada reemplaza al formulario.
      navigation.replace("IdeaPublished", { project: created });
    } catch (e) {
      // Se queda en el formulario, con lo escrito, para poder reintentar.
      notify(errorMessage(e));
    } finally {
      setPublishing(false);
    }
  }

  return (
    <View testID={CreateIdeaScreen.key} style={[styles.root, { paddingTop: insets.top }]}>
      <ScreenHeader title="Nueva idea de proyecto">
        <Text style={styles.progressText}>
          {completed} de {REQUIRED_FIELDS} campos obligatorios
        </Text>
        <IdeaProgress completed={completed} />
      </ScreenHeader>

      <ScrollView ref={scroll} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <NumberedSection number="01" title="Lo esencial" />
        <View
          style={styles.fields}
          onLayout={(e) => {
            essentialsY.current = e.nativeEvent.layout.y;
          }}
        >
          <View onLayout={(e) => measure("title", e)}>
            <TextField
              testID={CreateIdeaScreen.titleFieldKey}
              label="Título del proyecto"
              placeholder="Ej: App de movilidad sostenible"
              value={title}
              onChangeText={setTitle}
              error={errorOf("title")}
            />
          </View>
          <View testID={CreateIdeaScreen.typeFieldKey} onLayout={(e) => measure("type", e)}>
            <Text style={styles.label}>Tipo de innovación</Text>
            <Text style={styles.help}>Le da el ícono a la tarjeta de tu idea.</Text>
            <View style={styles.chips}>
              {innovationTypes.map((t) => (
                <InnovationTypeChip
                  key={t.key}
                  testID={InnovationTypeChip.keyFor("ChipIdeaType", t.key)}
                  type={t.key}
                  selected={innovationType === t.key}
                  onPress={() => setInnovationType(t.key)}
                />
              ))}
            </View>
            <FieldError message={errorOf("type")} />
          </View>
          <View onLayout={(e) => measure("problem", e)}>
            <TextField
              testID={CreateIdeaScreen.problemFieldKey}
              label="Problema a resolver"
              placeholder="¿Qué situación quieres mejorar o resolver?"
              value={problem}
              onChangeText={setProblem}
              multiline
              numberOfLines={3}
              error={errorOf("problem")}
            />
          </View>
          <View onLayout={(e) => measure("description", e)}>
            <TextField
              testID={CreateIdeaScreen.descriptionFieldKey}
              label="Descripción"
              placeholder="Cuenta cómo funcionaría y qué ya tienes hecho."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              error={errorOf("description")}
            />
          </View>
          {/* La pone el sistema al publicar: solo se muestra. */}
          <TextField
            testID={CreateIdeaScreen.dateFieldKey}
            label="Fecha de creación"
            value={longDate(createdAt)}
            onChangeText={() => undefined}
            editable={false}
          />
        </View>

        <NumberedSection number="02" title="El equipo que buscas" />
        <View style={styles.group} onLayout={(e) => measure("skills", e)}>
          <Text style={styles.label}>Habilidades requeridas</Text>
          <View style={styles.chips}>
            {skillsWanted.map((skill) => (
              <SelectableChip
                key={skill}
                testID={`ChipIdeaSelectedSkill-${skill}`}
                label={skill}
                selected
                onPress={() => toggle(setSkillsWanted, skill)}
              />
            ))}
            <Pressable
              testID={CreateIdeaScreen.addSkillKey}
              accessibilityRole="button"
              onPress={() => setShowSkills(true)}
              style={styles.addSkill}
            >
              <Text style={styles.addSkillLabel}>+ Agregar habilidad</Text>
            </Pressable>
          </View>
          <FieldError message={errorOf("skills")} />
        </View>

        <View style={styles.group}>
          <Text style={styles.label}>Máximo de miembros</Text>
          <View testID={CreateIdeaScreen.maxMembersFieldKey} style={styles.stepper}>
            <Text style={styles.stepperHint}>Personas en el equipo</Text>
            <Pressable
              testID={`${CreateIdeaScreen.maxMembersFieldKey}-remove`}
              accessibilityRole="button"
              accessibilityLabel="Menos personas"
              disabled={maxMembers <= MIN_MEMBERS}
              onPress={() => setMaxMembers((m) => m - 1)}
              style={styles.stepButton}
            >
              <MaterialIcons
                name="remove"
                size={AppTokens.iconSizeSmall}
                color={maxMembers <= MIN_MEMBERS ? AppColors.disabledText : AppColors.ink}
              />
            </Pressable>
            <Text style={styles.stepperValue}>{maxMembers}</Text>
            <Pressable
              testID={`${CreateIdeaScreen.maxMembersFieldKey}-add`}
              accessibilityRole="button"
              accessibilityLabel="Más personas"
              onPress={() => setMaxMembers((m) => m + 1)}
              style={styles.stepButton}
            >
              <MaterialIcons name="add" size={AppTokens.iconSizeSmall} color={AppColors.ink} />
            </Pressable>
          </View>
        </View>

        {/* Seleccion unica: tocar otra reemplaza la marcada. */}
        <View style={styles.group} onLayout={(e) => measure("stage", e)}>
          <Text style={styles.label}>Etapa actual</Text>
          <View style={styles.chips}>
            {PROJECT_STAGES.map((stage) => (
              <SelectableChip
                key={stage}
                testID={`ChipIdeaStage-${stage}`}
                label={stageLabelOf(stage)}
                selected={selectedStage === stage}
                onPress={() => setSelectedStage(stage)}
              />
            ))}
          </View>
          <FieldError message={errorOf("stage")} />
        </View>

        <NumberedSection number="03" title="Dale contexto" optional />
        <View style={styles.group}>
          <Text style={styles.label}>Imágenes o adjuntos</Text>
          {photos.length > 0 ? (
            <View style={styles.photos}>
              {photos.map((uri, i) => (
                <View key={uri}>
                  <Thumbnail testID={`IdeaPhoto-${i}`} uri={uri} />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Quitar imagen"
                    onPress={() => setPhotos((prev) => prev.filter((p) => p !== uri))}
                    style={styles.removePhoto}
                  >
                    <MaterialIcons name="close" size={AppTokens.iconSizeSmall} color={AppColors.ink} />
                  </Pressable>
                </View>
              ))}
            </View>
          ) : null}
          <Pressable testID={CreateIdeaScreen.photosKey} accessibilityRole="button" onPress={addPhotos} style={styles.dropzone}>
            <MaterialIcons name="image" size={AppTokens.iconSizeSmall} color={AppColors.muted} />
            <Text style={styles.dropzoneText}>Toca para subir imágenes</Text>
          </Pressable>
        </View>
      </ScrollView>

      {attempted && missing.length > 0 ? (
        <View style={styles.missing} accessibilityLiveRegion="polite">
          <Text testID={CreateIdeaScreen.missingKey} style={styles.missingText}>
            Para publicar te falta: {missing.map((f) => f.name).join(", ")}
          </Text>
        </View>
      ) : null}
      <View style={[styles.footer, { paddingBottom: AppTokens.gapL + insets.bottom }]}>
        <View style={styles.flex}>
          <SecondaryButton testID={CreateIdeaScreen.draftButtonKey} label="Guardar borrador" onPress={saveDraft} />
        </View>
        <View style={styles.flex}>
          <PrimaryButton
            testID={CreateIdeaScreen.publishButtonKey}
            label={publishing ? "Publicando..." : "Publicar"}
            onPress={publishing ? undefined : publish}
          />
        </View>
      </View>

      <BottomSheet visible={showSkills} onDismiss={() => setShowSkills(false)} title="Habilidades requeridas">
        <Text style={styles.sheetHelp}>Elige las que necesita tu equipo. Así te encuentran quienes las tienen.</Text>
        <View style={[styles.chips, styles.sheetChips]}>
          {skillsCatalog.map((skill) => (
            <SelectableChip
              key={skill}
              testID={`ChipIdeaSkill-${skill}`}
              label={skill}
              selected={skillsWanted.includes(skill)}
              onPress={() => toggle(setSkillsWanted, skill)}
            />
          ))}
        </View>
        <PrimaryButton testID={CreateIdeaScreen.skillsDoneKey} label="Listo" onPress={() => setShowSkills(false)} />
      </BottomSheet>
    </View>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? <Text style={styles.error}>{message}</Text> : null;
}

// La barra de avance de la cabecera: naranja sobre blanco con una marca por
// cada campo obligatorio.
function IdeaProgress({ completed }: { completed: number }) {
  const percent = (completed / REQUIRED_FIELDS) * 100;
  return (
    <View testID={CreateIdeaScreen.progressKey}>
      <View
        style={styles.track}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: REQUIRED_FIELDS, now: completed }}
      >
        <View style={[styles.fill, { width: `${percent}%` }]} />
      </View>
      <View style={styles.ticks}>
        {Array.from({ length: REQUIRED_FIELDS + 1 }, (_, i) => (
          <View key={i} style={styles.tick} />
        ))}
      </View>
    </View>
  );
}

// «01 Lo esencial»: el numero en Fraunces naranja, el titulo y, si aplica, la
// pildora «opcional».
function NumberedSection({ number, title, optional = false }: { number: string; title: string; optional?: boolean }) {
  return (
    <View style={styles.section} accessibilityRole="header">
      <Text style={styles.sectionNumber}>{number}</Text>
      <Text style={styles.sectionTitle}>{title}</Text>
      {optional ? (
        <View style={styles.optional}>
          <Text style={styles.optionalLabel}>opcional</Text>
        </View>
      ) : null}
    </View>
  );
}

// Las `Key` de Flutter y las nuevas de KORA.
CreateIdeaScreen.key = "CreateIdeaPage";
CreateIdeaScreen.titleFieldKey = "TextFormFieldIdeaTitle";
CreateIdeaScreen.problemFieldKey = "TextFormFieldIdeaProblem";
CreateIdeaScreen.descriptionFieldKey = "TextFormFieldIdeaDescription";
CreateIdeaScreen.dateFieldKey = "TextFormFieldIdeaDate";
CreateIdeaScreen.maxMembersFieldKey = "FieldIdeaMaxMembers";
CreateIdeaScreen.publishButtonKey = "ButtonIdeaPublish";
CreateIdeaScreen.draftButtonKey = "ButtonIdeaDraft";
CreateIdeaScreen.typeFieldKey = "FieldIdeaInnovationType";
CreateIdeaScreen.addSkillKey = "ButtonIdeaAddSkill";
CreateIdeaScreen.skillsDoneKey = "ButtonIdeaSkillsDone";
CreateIdeaScreen.photosKey = "ButtonIdeaPhotos";
CreateIdeaScreen.progressKey = "IdeaProgress";
CreateIdeaScreen.missingKey = "IdeaMissing";

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: AppColors.background },
  flex: { flex: 1 },
  scroll: { paddingHorizontal: AppTokens.screenPadding, paddingBottom: AppTokens.gapXl },
  progressText: AppTypography.small,
  track: {
    height: AppTokens.progressBarHeight,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.divider,
    borderWidth: AppTokens.hairline,
    overflow: "hidden",
  },
  fill: { height: "100%", backgroundColor: AppColors.orange },
  ticks: { flexDirection: "row", justifyContent: "space-between", marginTop: AppTokens.gapXs },
  tick: { width: AppTokens.progressTickWidth, height: AppTokens.progressTickHeight, backgroundColor: AppColors.primary },
  section: {
    flexDirection: "row",
    alignItems: "center",
    gap: AppTokens.gapS,
    marginTop: AppTokens.gapXl,
    marginBottom: AppTokens.gapM,
    paddingBottom: AppTokens.gapS,
    borderBottomWidth: AppTokens.hairline,
    borderBottomColor: AppColors.divider,
  },
  sectionNumber: AppTypography.sectionNumber,
  sectionTitle: AppTypography.labelLarge,
  optional: {
    paddingHorizontal: AppTokens.gapS,
    paddingVertical: AppTokens.hairline * 2,
    borderRadius: AppTokens.pillRadius,
    borderWidth: AppTokens.hairline,
    borderColor: AppColors.ink,
  },
  optionalLabel: AppTypography.pill,
  fields: { gap: AppTokens.gapM },
  group: { marginBottom: AppTokens.gapL },
  label: { ...AppTypography.labelLarge, marginBottom: AppTokens.gapS },
  help: { ...AppTypography.bodySmall, marginTop: -AppTokens.gapXs, marginBottom: AppTokens.gapS },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: AppTokens.chipGap },
  addSkill: {
    paddingHorizontal: AppTokens.gapM,
    paddingVertical: AppTokens.gapXs,
    borderRadius: AppTokens.pillRadius,
    borderWidth: AppTokens.hairline,
    borderColor: AppColors.primary,
    borderStyle: "dashed",
    backgroundColor: AppColors.lavender,
  },
  addSkillLabel: { ...AppTypography.pill, color: AppColors.primary },
  stepper: {
    height: AppTokens.fieldHeight,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: AppTokens.gapM,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    borderRadius: AppTokens.fieldRadius,
  },
  stepperHint: { ...AppTypography.field, color: AppColors.ink, flex: 1 },
  stepButton: {
    width: AppTokens.fieldHeight,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    borderLeftWidth: AppTokens.hairline,
    borderLeftColor: AppColors.divider,
  },
  stepperValue: { ...AppTypography.titleMedium, width: AppTokens.fieldHeight, textAlign: "center" },
  photos: { flexDirection: "row", flexWrap: "wrap", gap: AppTokens.gapM, marginBottom: AppTokens.gapM },
  removePhoto: {
    position: "absolute",
    top: AppTokens.gapXs,
    right: AppTokens.gapXs,
    backgroundColor: AppColors.surface,
    borderRadius: AppTokens.pillRadius,
    borderWidth: AppTokens.hairline,
    borderColor: AppColors.ink,
  },
  dropzone: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: AppTokens.gapS,
    minHeight: AppTokens.textAreaHeight,
    padding: AppTokens.gapM,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.muted,
    borderWidth: AppTokens.borderWidth,
    borderStyle: "dashed",
    borderRadius: AppTokens.dashedRadius,
  },
  dropzoneText: { ...AppTypography.bodySmall, textAlign: "center" },
  error: { ...AppTypography.bodySmall, color: AppColors.orange, marginTop: AppTokens.gapS },
  missing: {
    paddingHorizontal: AppTokens.screenPadding,
    paddingTop: AppTokens.gapM,
    backgroundColor: AppColors.surface,
    borderTopWidth: AppTokens.hairline,
    borderTopColor: AppColors.divider,
  },
  missingText: { ...AppTypography.bodySmall, color: AppColors.orange },
  footer: {
    flexDirection: "row",
    gap: AppTokens.gapM,
    paddingTop: AppTokens.gapM,
    paddingLeft: AppTokens.screenPadding,
    paddingRight: AppTokens.screenPadding + AppTokens.shadowOffset,
    backgroundColor: AppColors.surface,
    borderTopWidth: AppTokens.hairline,
    borderTopColor: AppColors.divider,
  },
  sheetHelp: { ...AppTypography.bodyMedium, marginBottom: AppTokens.gapM },
  sheetChips: { marginBottom: AppTokens.gapXl },
});
