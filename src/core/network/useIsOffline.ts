import { useNetworkState } from "expo-network";

// T13: `true` solo cuando el sistema dice que no hay conexion. Mientras no se
// sabe (`undefined`), se supone que hay: asi no sale la franja de «Sin
// conexión» al abrir la app.
export function useIsOffline(): boolean {
  const state = useNetworkState();
  return state.isConnected === false || state.isInternetReachable === false;
}
