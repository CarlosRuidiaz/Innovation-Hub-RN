import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { BottomSheet } from "@/src/core/components/BottomSheet";
import { PrimaryButton } from "@/src/core/components/Buttons";
import { HardShadow } from "@/src/core/components/HardShadow";
import { SelectableChip } from "@/src/core/components/Pill";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { noFocusOutline } from "@/src/core/components/noFocusOutline";
import { COMMENT_KINDS, CommentKind } from "../../domain/entities/ProjectComment";

export const COMMENT_KIND_LABELS: Record<CommentKind, string> = { suggestion: "Sugerencia", question: "Duda" };

type Props = {
  // Si es una respuesta del equipo, a quien responde. Las respuestas no llevan
  // categoria.
  replyTo: string | null;
  onSubmit: (text: string, kind: CommentKind | null) => Promise<boolean>;
  onDismiss: () => void;
};

// «Expresa tu opinión» (Figma, «Prototipo · Expresar opinión» y «Opinión
// escrita»): la hoja que sube al tocar «Escribe un comentario...». Arriba
// «Categorías», que despliega Sugerencia o Duda (por omision, sugerencia: los
// chips de la pagina filtran por esto); el campo de hasta 500 caracteres con su
// contador; y «Publicar comentario».
export function OpinionSheet({ replyTo, onSubmit, onDismiss }: Props) {
  const [text, setText] = useState("");
  const [kind, setKind] = useState<CommentKind>("suggestion");
  const [pickingKind, setPickingKind] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const replying = replyTo != null;

  const publish = async () => {
    if (text.trim().length === 0 || isSending) return;
    setIsSending(true);
    const ok = await onSubmit(text, replying ? null : kind);
    setIsSending(false);
    if (ok) onDismiss();
  };

  return (
    <BottomSheet visible onDismiss={onDismiss} testID={OpinionSheet.key}>
      <Text style={styles.title}>{replying ? `Responder a ${replyTo}` : "Expresa tu opinión"}</Text>
      {!replying ? (
        <View>
          <Pressable
            testID={OpinionSheet.kindKey}
            accessibilityRole="button"
            accessibilityLabel={`Categoría: ${COMMENT_KIND_LABELS[kind]}`}
            onPress={() => setPickingKind((v) => !v)}
            style={styles.kindRow}
          >
            <Text style={styles.kindLabel}>Categorías · {COMMENT_KIND_LABELS[kind]}</Text>
            <MaterialIcons name={pickingKind ? "expand-less" : "chevron-right"} size={AppTokens.iconSizeSmall} color={AppColors.ink} />
          </Pressable>
          {pickingKind ? (
            <View style={styles.kinds}>
              {COMMENT_KINDS.map((k) => (
                <SelectableChip
                  key={k}
                  label={COMMENT_KIND_LABELS[k]}
                  selected={kind === k}
                  onPress={() => {
                    setKind(k);
                    setPickingKind(false);
                  }}
                  testID={OpinionSheet.kindOptionKey(k)}
                />
              ))}
            </View>
          ) : null}
        </View>
      ) : null}
      <HardShadow radius={AppTokens.fieldRadius} style={styles.fieldShadow}>
        <View style={styles.field}>
          <TextInput
            testID={OpinionSheet.textKey}
            value={text}
            onChangeText={setText}
            placeholder={replying ? "Escribe tu respuesta..." : "Escribe tu opinión o sugerencia sobre este prototipo..."}
            placeholderTextColor={AppColors.muted}
            maxLength={AppTokens.opinionMaxLength}
            multiline
            autoFocus
            style={styles.input}
          />
          <Text style={styles.counter}>{`${text.length}/ ${AppTokens.opinionMaxLength}`}</Text>
        </View>
      </HardShadow>
      <PrimaryButton
        label={replying ? "Publicar respuesta" : "Publicar comentario"}
        onPress={publish}
        loading={isSending}
        disabled={text.trim().length === 0}
        testID={OpinionSheet.publishKey}
      />
    </BottomSheet>
  );
}

OpinionSheet.key = "OpinionSheet";
OpinionSheet.kindKey = "OpinionSheet.kind";
OpinionSheet.kindOptionKey = (kind: CommentKind) => `OpinionSheet.kind.${kind}`;
OpinionSheet.textKey = "OpinionSheet.text";
OpinionSheet.publishKey = "OpinionSheet.publish";

const styles = StyleSheet.create({
  title: { ...AppTypography.labelLarge, textAlign: "center" },
  kindRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: AppTokens.chipHeight,
    paddingHorizontal: AppTokens.gapM,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.chipBorderWidth,
    borderRadius: AppTokens.pillRadius,
  },
  kindLabel: AppTypography.pill,
  kinds: { flexDirection: "row", gap: AppTokens.chipGap, marginTop: AppTokens.gapS },
  fieldShadow: { marginRight: AppTokens.shadowOffset, marginBottom: AppTokens.shadowOffset },
  field: {
    minHeight: AppTokens.textAreaHeight * 2,
    padding: AppTokens.gapM,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    borderRadius: AppTokens.fieldRadius,
  },
  input: { ...AppTypography.bodyMedium, flex: 1, textAlignVertical: "top", ...noFocusOutline },
  counter: { ...AppTypography.small, textAlign: "right" },
});
