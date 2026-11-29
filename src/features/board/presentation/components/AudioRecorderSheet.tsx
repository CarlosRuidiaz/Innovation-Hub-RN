import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { BottomSheet } from "@/src/core/components/BottomSheet";
import { PrimaryButton, SecondaryButton } from "@/src/core/components/Buttons";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { useVoiceRecorder } from "../voiceRecorder";

// El tope de Figma: «01:00 / 02:00».
export const MAX_AUDIO_SEC = 120;

export const clock = (sec: number) =>
  `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;

type Phase = "ready" | "recording" | "done";

type Props = {
  visible: boolean;
  onDismiss: () => void;
  // La grabacion terminada: su ruta local y cuanto dura.
  onRecorded: (uri: string, durationSec: number) => void;
  onDenied: () => void;
  // El telefono no dejo grabar o no entrego el audio.
  onError: () => void;
};

// «Grabar audio» (Figma, «Audio · Lista para grabar», «Grabando» y «Grabación
// lista»): una hoja con el reloj, que se detiene sola a los dos minutos.
export function AudioRecorderSheet({ visible, onDismiss, onRecorded, onDenied, onError }: Props) {
  const recorder = useVoiceRecorder();
  const [phase, setPhase] = useState<Phase>("ready");
  const [result, setResult] = useState<{ uri: string; sec: number } | null>(null);
  const [busy, setBusy] = useState(false);
  // A los dos minutos se detiene sola.
  const limit = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Cuando empezo: la duracion no puede salir de `elapsed`, que en la detencion
  // automatica es el del momento de empezar.
  const startedAt = useRef(0);
  const clearLimit = () => {
    if (limit.current) clearTimeout(limit.current);
    limit.current = null;
  };
  useEffect(() => clearLimit, []);

  const elapsed = Math.min(recorder.elapsedSec, MAX_AUDIO_SEC);

  async function start() {
    setBusy(true);
    try {
      const ok = await recorder.start();
      if (!ok) {
        onDenied();
        return;
      }
      startedAt.current = Date.now();
      setPhase("recording");
      limit.current = setTimeout(() => void stop(), MAX_AUDIO_SEC * 1000);
    } catch {
      onError();
    } finally {
      setBusy(false);
    }
  }

  async function stop() {
    clearLimit();
    setBusy(true);
    try {
      const sec = Math.min(Math.max(Math.round((Date.now() - startedAt.current) / 1000), 1), MAX_AUDIO_SEC);
      const uri = await recorder.stop();
      if (uri.length === 0) throw new Error("sin audio");
      setResult({ uri, sec });
      setPhase("done");
    } catch {
      setPhase("ready");
      onError();
    } finally {
      setBusy(false);
    }
  }

  function close() {
    clearLimit();
    if (phase === "recording") void recorder.stop().catch(() => undefined);
    setPhase("ready");
    setResult(null);
    onDismiss();
  }

  function addToBoard() {
    if (result) onRecorded(result.uri, result.sec);
    setPhase("ready");
    setResult(null);
  }

  const title = phase === "ready" ? "Lista para grabar" : phase === "recording" ? "Grabando" : "Grabación lista";

  return (
    <BottomSheet testID={AudioRecorderSheet.key} visible={visible} onDismiss={close} title={title}>
      <View style={styles.center}>
        <View style={[styles.mic, phase === "recording" ? styles.micOn : null]}>
          <MaterialIcons
            name={phase === "done" ? "check" : "mic"}
            size={AppTokens.iconSize}
            color={phase === "recording" ? AppColors.white : AppColors.orange}
          />
        </View>
        <Text testID={AudioRecorderSheet.clockKey} style={styles.clock}>
          {clock(phase === "done" ? (result?.sec ?? 0) : elapsed)} / {clock(MAX_AUDIO_SEC)}
        </Text>
        <Text style={styles.hint}>
          {phase === "ready"
            ? "Comparte tus ideas en voz alta. Puedes grabar hasta dos minutos."
            : phase === "recording"
              ? "Habla cerca del micrófono."
              : "Agrégala al tablero o vuelve a grabar."}
        </Text>
      </View>
      <View style={styles.buttons}>
        {phase === "ready" ? (
          <PrimaryButton testID={AudioRecorderSheet.startKey} label="Empezar a grabar" onPress={busy ? undefined : start} />
        ) : phase === "recording" ? (
          <PrimaryButton testID={AudioRecorderSheet.stopKey} label="Detener grabación" onPress={busy ? undefined : stop} />
        ) : (
          <>
            <PrimaryButton testID={AudioRecorderSheet.addKey} label="Agregar al tablero" onPress={addToBoard} />
            <SecondaryButton
              testID={AudioRecorderSheet.againKey}
              label="Grabar de nuevo"
              onPress={() => {
                setResult(null);
                setPhase("ready");
              }}
            />
          </>
        )}
      </View>
    </BottomSheet>
  );
}

AudioRecorderSheet.key = "AudioRecorderSheet";
AudioRecorderSheet.clockKey = "AudioRecorderClock";
AudioRecorderSheet.startKey = "ButtonAudioStart";
AudioRecorderSheet.stopKey = "ButtonAudioStop";
AudioRecorderSheet.addKey = "ButtonAudioAdd";
AudioRecorderSheet.againKey = "ButtonAudioAgain";

const styles = StyleSheet.create({
  center: { alignItems: "center", gap: AppTokens.gapS, marginBottom: AppTokens.gapXl },
  mic: {
    width: AppTokens.typeTileSize,
    height: AppTokens.typeTileSize,
    borderRadius: AppTokens.typeTileSize / 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
  },
  micOn: { backgroundColor: AppColors.orange },
  clock: AppTypography.titleLarge,
  hint: { ...AppTypography.bodySmall, textAlign: "center" },
  buttons: { gap: AppTokens.gapM, paddingRight: AppTokens.shadowOffset },
});
