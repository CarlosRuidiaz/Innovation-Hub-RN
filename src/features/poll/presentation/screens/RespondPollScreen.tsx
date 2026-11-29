import { RouteProp, StackActions, useNavigation, useRoute } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { PrimaryButton } from "@/src/core/components/Buttons";
import { HardShadow } from "@/src/core/components/HardShadow";
import { TextField } from "@/src/core/components/TextField";
import { useSnackbar } from "@/src/core/feedback/SnackbarProvider";
import { useSession } from "@/src/features/auth/presentation/context/SessionContext";
import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { newPollResponse } from "../../domain/entities/PollResponse";
import { closingMeta, PollFooter, PollHeader } from "../components/PollChrome";
import { usePollViewModel } from "../viewmodels/usePollViewModel";

// Responder una encuesta (Figma, «NEGRO · Tarea 7 · Responder encuesta»): la
// cabecera con el proyecto, la pregunta y cuando cierra; cada opcion es una
// tarjeta con borde y sombra dura que se rellena de morado al elegirla; un
// comentario opcional; y «Enviar respuesta» fijo abajo. Al enviar, los
// resultados reemplazan esta pantalla.
export default function RespondPollScreen() {
  const { poll, projectTitle } = useRoute<RouteProp<RootStackParamList, "RespondPoll">>().params;
  const navigation = useNavigation();
  const snackbar = useSnackbar();
  const { currentUser } = useSession();
  const vm = usePollViewModel();

  const [answers, setAnswers] = useState<(number | null)[]>(() => poll.questions.map(() => null));
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);

  // Para «47 respuestas» en la cabecera.
  const { loadResponsesForPoll } = vm;
  useEffect(() => {
    if (poll.id != null) loadResponsesForPoll(poll.id);
  }, [loadResponsesForPoll, poll.id]);
  const responseCount = (vm.pollResponses[poll.id ?? ""] ?? []).length;

  const choose = (question: number, option: number) =>
    setAnswers((prev) => prev.map((a, k) => (k === question ? option : a)));

  const send = async () => {
    if (answers.some((a) => a == null)) {
      snackbar("Debes responder todas las preguntas", { title: "Error" });
      return;
    }

    setSending(true);
    // Se vuelve a mirar justo antes de enviar: entre abrir la pantalla y
    // pulsar Enviar pudo haber respondido en otro lado o haberse cerrado.
    const user = currentUser();
    if (user == null || poll.id == null || !(await vm.canRespond(poll))) {
      setSending(false);
      snackbar("Ya no puedes responder esta encuesta.", { title: "Acceso denegado" });
      return;
    }

    const created = await vm.respondPoll(
      newPollResponse({
        pollId: poll.id,
        respondentId: user.userId,
        answers: answers as number[],
        comment: comment.trim(),
      }),
    );
    setSending(false);

    if (created != null) {
      // El `Get.offNamed` de Flutter: los resultados toman el lugar de esta pantalla.
      navigation.dispatch(StackActions.replace("PollResults", { poll }));
    } else {
      snackbar("No se pudo enviar la respuesta", { title: "Error" });
    }
  };

  return (
    <View style={styles.screen} testID={RespondPollScreen.key}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <PollHeader kicker={projectTitle ?? "Encuesta"} title={poll.title} meta={closingMeta(poll.closesAt, responseCount)} />
        <View style={styles.body}>
          {poll.description.length > 0 ? <Text style={styles.description}>{poll.description}</Text> : null}
          {poll.questions.map((question, i) => (
            <View key={i} style={styles.question}>
              <Text style={styles.questionText}>{`${i + 1}. ${question.text}`}</Text>
              {question.options.map((option, j) => {
                const selected = answers[i] === j;
                return (
                  <HardShadow key={j} radius={AppTokens.fieldRadius} style={styles.optionShadow}>
                    <Pressable
                      testID={RespondPollScreen.optionKey(i, j)}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: selected }}
                      onPress={() => choose(i, j)}
                      style={[styles.option, selected ? styles.optionSelected : null]}
                    >
                      <View style={[styles.radio, selected ? styles.radioSelected : null]} />
                      <Text style={[styles.optionText, selected ? styles.optionTextSelected : null]}>{option}</Text>
                    </Pressable>
                  </HardShadow>
                );
              })}
            </View>
          ))}
          <TextField
            testID={RespondPollScreen.commentFieldKey}
            label="¿Por qué elegiste esa opción?"
            placeholder="Opcional, pero nos ayuda mucho."
            value={comment}
            onChangeText={setComment}
            multiline
            numberOfLines={3}
          />
        </View>
      </ScrollView>
      <PollFooter>
        <PrimaryButton testID={RespondPollScreen.submitKey} label="Enviar respuesta" loading={sending} onPress={send} />
      </PollFooter>
    </View>
  );
}

RespondPollScreen.key = "RespondPollPage";
RespondPollScreen.optionKey = (question: number, option: number) => `RespondPollPage.q${question}.o${option}`;
RespondPollScreen.commentFieldKey = "RespondPollPage.comment";
RespondPollScreen.submitKey = "RespondPollPage.submit";

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  scroll: { paddingBottom: AppTokens.gapXl },
  body: { paddingHorizontal: AppTokens.screenPadding, paddingTop: AppTokens.gapM, gap: AppTokens.sectionGap },
  description: AppTypography.bodySmall,
  question: { gap: AppTokens.gapM },
  questionText: { ...AppTypography.labelLarge, fontSize: AppTypography.bodyLarge.fontSize },
  optionShadow: { marginRight: AppTokens.shadowOffset },
  option: {
    minHeight: AppTokens.pollOptionHeight,
    flexDirection: "row",
    alignItems: "center",
    gap: AppTokens.gapM,
    paddingHorizontal: AppTokens.gapL,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    borderRadius: AppTokens.fieldRadius,
  },
  optionSelected: { backgroundColor: AppColors.primary },
  radio: {
    width: AppTokens.pollRadioSize,
    height: AppTokens.pollRadioSize,
    borderRadius: AppTokens.pillRadius,
    borderWidth: AppTokens.hairline,
    borderColor: AppColors.ink,
    backgroundColor: AppColors.surface,
  },
  radioSelected: { borderColor: AppColors.white, borderWidth: AppTokens.borderWidth },
  optionText: { ...AppTypography.bodyMedium, flex: 1 },
  optionTextSelected: { ...AppTypography.labelLarge, color: AppColors.white },
});
