import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React, { useRef, useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { noFocusOutline } from "@/src/core/components/noFocusOutline";

// El campo con el boton redondo de enviar, al pie del chat y de los
// comentarios. Lo escrito solo se borra si se envio.
type Props = {
  placeholder: string;
  sendLabel: string;
  onSend: (text: string) => Promise<boolean>;
  testID: string;
};

export function ComposeBar({ placeholder, sendLabel, onSend, testID }: Props) {
  const insets = useSafeAreaInsets();
  const [text, setText] = useState("");
  const busy = useRef(false);
  const empty = text.trim().length === 0;

  const send = async () => {
    if (empty || busy.current) return;
    busy.current = true;
    try {
      if (await onSend(text)) setText((now) => (now === text ? "" : now));
    } finally {
      busy.current = false;
    }
  };

  return (
    <View style={[styles.bar, { paddingBottom: AppTokens.gapM + insets.bottom }]}>
      <TextInput
        testID={`${testID}.field`}
        accessibilityLabel={placeholder}
        value={text}
        onChangeText={setText}
        onSubmitEditing={send}
        placeholder={placeholder}
        placeholderTextColor={AppColors.muted}
        style={styles.input}
      />
      <Pressable
        testID={`${testID}.send`}
        accessibilityRole="button"
        accessibilityLabel={sendLabel}
        accessibilityState={{ disabled: empty }}
        disabled={empty}
        onPress={send}
        style={[styles.send, empty ? styles.off : null]}
      >
        <MaterialIcons name="send" size={AppTokens.iconSizeSmall} color={AppColors.white} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    gap: AppTokens.gapM,
    paddingHorizontal: AppTokens.screenPadding,
    paddingTop: AppTokens.gapM,
  },
  input: {
    ...noFocusOutline,
    ...AppTypography.field,
    color: AppColors.ink,
    flex: 1,
    minWidth: 0,
    height: AppTokens.fieldHeight,
    paddingHorizontal: AppTokens.fieldPadding,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    borderRadius: AppTokens.pillRadius,
  },
  send: {
    width: AppTokens.sendButtonSize,
    height: AppTokens.sendButtonSize,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AppColors.primary,
    borderRadius: AppTokens.pillRadius,
  },
  off: { backgroundColor: AppColors.disabledText },
});
