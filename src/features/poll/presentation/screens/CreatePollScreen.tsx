import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { PrimaryButton, SecondaryButton } from "@/src/core/components/Buttons";
import { DatePickerDialog } from "@/src/core/components/DatePickerDialog";
import { HardShadow } from "@/src/core/components/HardShadow";
import { Pill, SelectableChip } from "@/src/core/components/Pill";
import { TextField } from "@/src/core/components/TextField";
import { academicPrograms } from "@/src/core/catalogs";
import { useSnackbar } from "@/src/core/feedback/SnackbarProvider";
import { useSession } from "@/src/features/auth/presentation/context/SessionContext";
import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { newPoll } from "../../domain/entities/Poll";
import { endOfDay, longDateOf, PollFooter, PollHeader } from "../components/PollChrome";
import { usePollViewModel } from "../viewmodels/usePollViewModel";

type QuestionData = { text: string; options: string[] };

const DAY = 24 * 3600_000;
const REQUIRED = "Requerido";

const newQuestion = (): QuestionData => ({ text: "", options: ["", ""] });

// Crear una encuesta (Figma, «NEGRO · Tarea 7 · Crear encuesta»): titulo,
// descripcion, preguntas de opcion unica (cada una con dos opciones o mas, en
// un recuadro con sombra dura), fecha de cierre, audiencia opcional con los
// chips de los programas y «Publicar encuesta» fijo abajo.
export default function CreatePollScreen() {
  const { project } = useRoute<RouteProp<RootStackParamList, "CreatePoll">>().params;
  const navigation = useNavigation();
  const snackbar = useSnackbar();
  const { currentUser } = useSession();
  const vm = usePollViewModel();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [closesAt, setClosesAt] = useState<Date | null>(null);
  const [audience, setAudience] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuestionData[]>([newQuestion()]);
  const [publishing, setPublishing] = useState(false);
  const [picking, setPicking] = useState(false);
  // El rango del calendario: desde hoy hasta dentro de un año.
  const [now] = useState(() => Date.now());
  // Los mensajes de los `validator` de Flutter: aparecen al intentar publicar.
  const [errors, setErrors] = useState<{ title?: string; description?: string; questions: (string | undefined)[] }>({
    questions: [],
  });

  const editQuestion = (i: number, change: (q: QuestionData) => QuestionData) =>
    setQuestions((qs) => qs.map((q, k) => (k === i ? change(q) : q)));
  const addQuestion = () => setQuestions((qs) => [...qs, newQuestion()]);
  const removeQuestion = (i: number) => setQuestions((qs) => qs.filter((_, k) => k !== i));
  const addOption = (i: number) => editQuestion(i, (q) => ({ ...q, options: [...q.options, ""] }));
  const removeOption = (i: number, j: number) =>
    editQuestion(i, (q) => ({ ...q, options: q.options.filter((_, k) => k !== j) }));

  // El `Form.validate()` de Flutter: titulo, descripcion y el texto de cada pregunta.
  const validate = () => {
    const next = {
      title: title.trim().length === 0 ? REQUIRED : undefined,
      description: description.trim().length === 0 ? REQUIRED : undefined,
      questions: questions.map((q) => (q.text.trim().length === 0 ? REQUIRED : undefined)),
    };
    setErrors(next);
    return next.title == null && next.description == null && next.questions.every((e) => e == null);
  };

  const publish = async () => {
    if (!validate()) return;
    if (closesAt == null) {
      snackbar("Debes seleccionar una fecha de cierre", { title: "Error" });
      return;
    }
    for (const q of questions) {
      if (q.options.some((o) => o.trim().length === 0)) {
        snackbar("Todas las opciones deben tener texto", { title: "Error" });
        return;
      }
      if (q.options.length < 2) {
        snackbar("Cada pregunta debe tener al menos 2 opciones", { title: "Error" });
        return;
      }
    }

    setPublishing(true);
    const user = currentUser();
    if (user == null || project.id == null) {
      setPublishing(false);
      return;
    }

    const created = await vm.createPoll(
      newPoll({
        projectId: project.id,
        authorId: user.userId,
        title: title.trim(),
        description: description.trim(),
        closesAt,
        audienceProgram: audience,
        questions: questions.map((q) => ({ text: q.text.trim(), options: q.options.map((o) => o.trim()) })),
      }),
    );
    setPublishing(false);

    if (created != null) {
      navigation.goBack();
    } else {
      snackbar("No se pudo crear la encuesta", { title: "Error" });
    }
  };

  return (
    <View style={styles.screen} testID={CreatePollScreen.key}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <PollHeader title="Nueva encuesta" />
        <View style={styles.body}>
          <TextField
            testID={CreatePollScreen.titleFieldKey}
            label="Título de la encuesta"
            placeholder="¿Qué rutas usarías con más frecuencia?"
            value={title}
            onChangeText={setTitle}
            error={errors.title}
          />
          <TextField
            testID={CreatePollScreen.descriptionFieldKey}
            label="Descripción"
            placeholder="Cuéntale a la comunidad para qué te sirve esta respuesta."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            error={errors.description}
          />

          <Text style={styles.groupLabel}>Preguntas</Text>
          {questions.map((q, i) => (
            <HardShadow key={i} radius={AppTokens.cardRadius} style={styles.questionShadow}>
              <View testID={CreatePollScreen.questionKey(i)} style={styles.questionBox}>
                <View style={styles.row}>
                  <View style={styles.flex}>
                    <TextField
                      testID={CreatePollScreen.questionFieldKey(i)}
                      label={`Pregunta ${i + 1}`}
                      placeholder="¿Qué quieres preguntar?"
                      value={q.text}
                      onChangeText={(text) => editQuestion(i, (old) => ({ ...old, text }))}
                      error={errors.questions[i]}
                    />
                  </View>
                  {questions.length > 1 ? (
                    <Pressable
                      testID={CreatePollScreen.removeQuestionKey(i)}
                      accessibilityRole="button"
                      accessibilityLabel="Eliminar pregunta"
                      onPress={() => removeQuestion(i)}
                      hitSlop={AppTokens.gapS}
                    >
                      <MaterialIcons name="delete-outline" size={AppTokens.iconSize} color={AppColors.muted} />
                    </Pressable>
                  ) : null}
                </View>
                {q.options.map((option, j) => (
                  <View key={j} style={styles.row}>
                    <View style={styles.flex}>
                      <TextField
                        testID={CreatePollScreen.optionFieldKey(i, j)}
                        label=""
                        placeholder={`Opción ${j + 1}`}
                        value={option}
                        onChangeText={(text) =>
                          editQuestion(i, (old) => ({ ...old, options: old.options.map((o, k) => (k === j ? text : o)) }))
                        }
                      />
                    </View>
                    {q.options.length > 2 ? (
                      <Pressable
                        testID={CreatePollScreen.removeOptionKey(i, j)}
                        accessibilityRole="button"
                        accessibilityLabel="Quitar opción"
                        onPress={() => removeOption(i, j)}
                        hitSlop={AppTokens.gapS}
                      >
                        <MaterialIcons name="remove-circle-outline" size={AppTokens.iconSizeSmall} color={AppColors.muted} />
                      </Pressable>
                    ) : null}
                  </View>
                ))}
                <Pressable
                  testID={CreatePollScreen.addOptionKey(i)}
                  accessibilityRole="button"
                  onPress={() => addOption(i)}
                  hitSlop={AppTokens.gapS}
                  style={styles.addOption}
                >
                  <Text style={styles.link}>+ Añadir opción</Text>
                </Pressable>
              </View>
            </HardShadow>
          ))}
          <SecondaryButton testID={CreatePollScreen.addQuestionKey} label="Añadir pregunta" onPress={addQuestion} />

          <View style={styles.group}>
            <Text style={styles.fieldLabel}>Fecha de cierre</Text>
            <Pressable
              testID={CreatePollScreen.closesAtKey}
              accessibilityRole="button"
              onPress={() => setPicking(true)}
              style={styles.dateField}
            >
              <Text style={closesAt == null ? styles.datePlaceholder : styles.dateText}>
                {closesAt == null ? "Elige una fecha futura" : longDateOf(closesAt)}
              </Text>
              <MaterialIcons name="calendar-today" size={AppTokens.iconSizeSmall} color={AppColors.muted} />
            </Pressable>
          </View>

          <View style={styles.group}>
            <View style={styles.audienceTitle}>
              <Text style={styles.fieldLabel}>Audiencia objetivo</Text>
              <Pill label="opcional" />
            </View>
            {/* Un programa o ninguno (toda la comunidad): tocar el elegido lo quita. */}
            <View style={styles.chips}>
              {academicPrograms.map((program) => (
                <SelectableChip
                  key={program}
                  label={program}
                  selected={audience === program}
                  onPress={() => setAudience((current) => (current === program ? null : program))}
                  testID={CreatePollScreen.audienceOptionKey(program)}
                />
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
      <PollFooter>
        <PrimaryButton testID={CreatePollScreen.submitKey} label="Publicar encuesta" loading={publishing} onPress={publish} />
      </PollFooter>

      <DatePickerDialog
        visible={picking}
        initialDate={closesAt ?? new Date(now + DAY)}
        firstDate={new Date(now)}
        lastDate={new Date(now + 365 * DAY)}
        onConfirm={(date) => {
          setClosesAt(endOfDay(date));
          setPicking(false);
        }}
        onDismiss={() => setPicking(false)}
      />
    </View>
  );
}

CreatePollScreen.key = "CreatePollPage";
CreatePollScreen.titleFieldKey = "CreatePollPage.title";
CreatePollScreen.descriptionFieldKey = "CreatePollPage.description";
CreatePollScreen.closesAtKey = "CreatePollPage.closesAt";
CreatePollScreen.audienceKey = "CreatePollPage.audience";
CreatePollScreen.audienceOptionKey = (program: string) => `CreatePollPage.audience.${program}`;
CreatePollScreen.questionKey = (i: number) => `CreatePollPage.question.${i}`;
CreatePollScreen.questionFieldKey = (i: number) => `CreatePollPage.question.${i}.text`;
CreatePollScreen.removeQuestionKey = (i: number) => `CreatePollPage.question.${i}.remove`;
CreatePollScreen.optionFieldKey = (i: number, j: number) => `CreatePollPage.question.${i}.option.${j}`;
CreatePollScreen.removeOptionKey = (i: number, j: number) => `CreatePollPage.question.${i}.option.${j}.remove`;
CreatePollScreen.addOptionKey = (i: number) => `CreatePollPage.question.${i}.addOption`;
CreatePollScreen.addQuestionKey = "CreatePollPage.addQuestion";
CreatePollScreen.submitKey = "CreatePollPage.submit";

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  scroll: { paddingBottom: AppTokens.gapXl },
  body: { paddingHorizontal: AppTokens.screenPadding, paddingTop: AppTokens.gapM, gap: AppTokens.gapL },
  flex: { flex: 1 },
  row: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapS },
  groupLabel: AppTypography.small,
  questionShadow: { marginRight: AppTokens.shadowOffset, marginBottom: AppTokens.shadowOffset },
  questionBox: {
    gap: AppTokens.gapS,
    padding: AppTokens.gapM,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    borderRadius: AppTokens.cardRadius,
  },
  addOption: { alignSelf: "flex-start", paddingVertical: AppTokens.gapXs },
  link: { ...AppTypography.labelLarge, color: AppColors.accent },
  group: { gap: AppTokens.gapS },
  fieldLabel: AppTypography.labelLarge,
  dateField: {
    height: AppTokens.fieldHeight,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: AppTokens.fieldPadding,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    borderRadius: AppTokens.fieldRadius,
  },
  dateText: AppTypography.bodyLarge,
  datePlaceholder: AppTypography.field,
  audienceTitle: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapS },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: AppTokens.chipGap },
});
