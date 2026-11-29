import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect, useRef, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { KoraDevice, KoraKind } from "../../domain/entities/KoraDevice";
import { KoraFailure } from "../../domain/KoraFailure";
import { KoraRepository } from "../../domain/repositories/KoraRepository";

// El dialogo de conexion: conectando, conectado, o cerrado.
export type KoraLink = { phase: "connecting" | "connected"; device: KoraDevice };

const messageOf = (e: unknown, fallback: string) => (e instanceof KoraFailure ? e.message : fallback);

// Buscar y conectar dispositivos de un tipo. Lo usan Kora Touch, Kora Pen y la
// pantalla de proyectar un documento.
export function useKoraDevicesViewModel(kind: KoraKind) {
  const repository = useInject<KoraRepository>(TOKENS.KoraRepo);
  const [devices, setDevices] = useState<KoraDevice[]>([]);
  const [searched, setSearched] = useState(false);
  const [searching, setSearching] = useState(false);
  const [link, setLink] = useState<KoraLink | null>(null);
  const [error, setError] = useState<string | null>(null);

  const alive = useRef(true);
  const busy = useRef(false);
  // Solo vale el ultimo intento: cerrar el dialogo lo cancela.
  const attempt = useRef(0);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      attempt.current += 1;
    };
  }, []);

  const reload = useCallback(
    () =>
      repository.getDevices(kind).then(
        (found) => {
          if (alive.current) setDevices(found);
        },
        // Si falla, se queda lo que habia.
        () => undefined,
      ),
    [repository, kind],
  );

  // Al volver de otra pantalla de Kora pudo cambiar lo conectado.
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  const search = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setSearching(true);
    setError(null);
    try {
      const found = await repository.searchDevices(kind);
      if (!alive.current) return;
      setDevices(found);
      setSearched(true);
    } catch (e) {
      if (alive.current) setError(messageOf(e, "No pudimos buscar dispositivos. Inténtalo de nuevo."));
    } finally {
      busy.current = false;
      if (alive.current) setSearching(false);
    }
  }, [repository, kind]);

  const connect = useCallback(
    async (device: KoraDevice) => {
      const mine = ++attempt.current;
      setError(null);
      setLink({ phase: "connecting", device });
      try {
        const connected = await repository.connect(device.id);
        if (mine !== attempt.current) {
          // Se cerro el dialogo mientras conectaba: no queda conectado, salvo
          // que ya haya otro intento, que es el que manda.
          if (attempt.current === mine + 1) await repository.disconnect(device.id).catch(() => undefined);
          await reload();
          return;
        }
        setLink({ phase: "connected", device: connected });
        await reload();
      } catch (e) {
        if (mine !== attempt.current) return;
        setLink(null);
        setError(messageOf(e, "No pudimos conectar el dispositivo. Inténtalo de nuevo."));
      }
    },
    [repository, reload],
  );

  // Cierra el dialogo: si estaba conectando, lo cancela; si ya conecto, sigue
  // conectado.
  const closeLink = useCallback(() => {
    if (link?.phase === "connecting") attempt.current += 1;
    setLink(null);
  }, [link]);

  const disconnect = useCallback(
    async (device: KoraDevice) => {
      setError(null);
      try {
        await repository.disconnect(device.id);
      } catch (e) {
        if (alive.current) setError(messageOf(e, "No pudimos desconectar el dispositivo."));
      }
      await reload();
    },
    [repository, reload],
  );

  return {
    devices,
    connected: devices.find((d) => d.connected) ?? null,
    // Se busco y no aparecio ninguno.
    nothingFound: searched && devices.length === 0,
    searching,
    link,
    error,
    search,
    connect,
    closeLink,
    disconnect,
  };
}
