import mockAsyncStorage from "@react-native-async-storage/async-storage/jest/async-storage-mock";
import "react-native-gesture-handler/jestSetup";

console.log("✅ Jest setup file loaded successfully");

jest.mock("@react-native-async-storage/async-storage", () => mockAsyncStorage);

jest.mock("react-native-gesture-handler", () =>
  jest.requireActual("react-native-gesture-handler"),
);

// T13: en las pruebas hay conexion, salvo que una prueba diga otra cosa con
// `mockNetwork.connected = false`.
jest.mock("expo-network", () => {
  const state = { connected: true };
  return {
    __mockNetwork: state,
    useNetworkState: () => ({ isConnected: state.connected, isInternetReachable: state.connected }),
  };
});
