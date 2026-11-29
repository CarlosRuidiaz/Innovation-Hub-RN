import React, { useState } from "react";
import { StyleSheet, View } from "react-native";

import { BottomSheet } from "@/src/core/components/BottomSheet";
import { PrimaryButton } from "@/src/core/components/Buttons";
import { TextField } from "@/src/core/components/TextField";
import { AppTokens } from "@/src/theme/tokens";

type Props = {
  visible: boolean;
  // «Texto» pide solo el texto; «Nota» pide titulo y contenido.
  withBody: boolean;
  onDismiss: () => void;
  onAdd: (title: string, text: string) => void;
};

// La hoja para escribir en el tablero con las herramientas «Texto» y «Nota».
export function NoteSheet({ visible, withBody, onDismiss, onAdd }: Props) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");

  const close = () => {
    setTitle("");
    setText("");
    onDismiss();
  };

  const add = () => {
    onAdd(title.trim(), text.trim());
    setTitle("");
    setText("");
  };

  return (
    <BottomSheet testID={NoteSheet.key} visible={visible} onDismiss={close} title={withBody ? "Nueva nota" : "Nuevo texto"}>
      <View style={styles.fields}>
        <TextField
          testID={NoteSheet.titleKey}
          label={withBody ? "Título" : "Texto"}
          placeholder={withBody ? "Ej: Monopatín solar" : "Escribe algo para el equipo"}
          value={title}
          onChangeText={setTitle}
          maxLength={80}
        />
        {withBody ? (
          <TextField
            testID={NoteSheet.bodyKey}
            label="Contenido"
            placeholder="Una idea por línea"
            value={text}
            onChangeText={setText}
            multiline
            numberOfLines={4}
          />
        ) : null}
      </View>
      <View style={styles.button}>
        <PrimaryButton testID={NoteSheet.addKey} label="Agregar al tablero" onPress={title.trim() ? add : undefined} />
      </View>
    </BottomSheet>
  );
}

NoteSheet.key = "BoardNoteSheet";
NoteSheet.titleKey = "TextFieldBoardNoteTitle";
NoteSheet.bodyKey = "TextFieldBoardNoteBody";
NoteSheet.addKey = "ButtonBoardNoteAdd";

const styles = StyleSheet.create({
  fields: { gap: AppTokens.gapM, marginBottom: AppTokens.gapXl },
  button: { paddingRight: AppTokens.shadowOffset },
});
