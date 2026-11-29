import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import { useCallback } from "react";

// La grabadora de «Grabar audio», sobre `expo-audio`. Va aparte para que la
// hoja no dependa de la libreria y las pruebas puedan cambiarla.
export function useVoiceRecorder() {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const state = useAudioRecorderState(recorder, 250);

  // Pide el permiso del microfono y empieza. Falso si no lo dieron.
  const start = useCallback(async () => {
    const permission = await requestRecordingPermissionsAsync();
    if (!permission.granted) return false;
    await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
    await recorder.prepareToRecordAsync();
    recorder.record();
    return true;
  }, [recorder]);

  // Detiene y devuelve la ruta local del audio.
  const stop = useCallback(async () => {
    await recorder.stop();
    await setAudioModeAsync({ allowsRecording: false }).catch(() => undefined);
    return recorder.uri ?? "";
  }, [recorder]);

  return {
    start,
    stop,
    isRecording: state.isRecording,
    elapsedSec: Math.floor((state.durationMillis ?? 0) / 1000),
  };
}
