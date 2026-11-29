import { configure } from "@testing-library/react-native";

// Con toda la suite en paralelo, el segundo que esperan `findBy…` y `waitFor`
// de fábrica a veces no alcanza.
configure({ asyncUtilTimeout: 10000 });
