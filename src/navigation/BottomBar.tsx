import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppColors, AppTokens, AppTypography } from "../theme/tokens";
import { TabParamList } from "./types";

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

// Las `Key` de las pestañas en Flutter, como `testID`.
export const HomeTabKeys = {
  // La pagina con la barra inferior: verla es estar dentro de la app.
  page: "HomePage",
  home: "NavInicio",
  myProjects: "NavMisProyectos",
  create: "NavCrear",
  notifications: "NavNotificaciones",
  profile: "NavPerfil",
} as const;

// Las cinco pestañas de KORA (decisiones de producto, seccion 4) con sus iconos
// de contorno, como en Figma. Son de `MaterialCommunityIcons` porque
// `MaterialIcons` no trae la casa ni el marcador en contorno.
const ITEMS: Record<keyof TabParamList, { key: string; label: string; icon: IconName }> = {
  Home: { key: HomeTabKeys.home, label: "Inicio", icon: "home-outline" },
  MyProjects: { key: HomeTabKeys.myProjects, label: "Mis proyectos", icon: "bookmark-outline" },
  Create: { key: HomeTabKeys.create, label: "Crear", icon: "plus-circle-outline" },
  Notifications: { key: HomeTabKeys.notifications, label: "Notificaciones", icon: "bell-outline" },
  Profile: { key: HomeTabKeys.profile, label: "Mi Perfil", icon: "account-outline" },
};

// La barra inferior de KORA (guia de estilo, secciones 4 y 5): blanca, con una
// raya de tinta arriba, 69 de alto y cinco pestañas. La activa va en `primary`
// (icono y etiqueta en negrita); las demas, en tinta. «Crear» no es una
// pestaña: abre la pantalla de nueva idea encima.
export function BottomBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { height: AppTokens.navBarHeight + insets.bottom, paddingBottom: insets.bottom }]}>
      {state.routes.map((route, index) => {
        const name = route.name as keyof TabParamList;
        const item = ITEMS[name];

        if (name === "Create") {
          return (
            <Pressable
              key={route.key}
              testID={item.key}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              onPress={() => navigation.navigate("CreateIdea")}
              style={styles.item}
            >
              <MaterialCommunityIcons name={item.icon} size={AppTokens.iconSize} color={AppColors.ink} />
              <Text style={AppTypography.navLabel} numberOfLines={1}>
                {item.label}
              </Text>
            </Pressable>
          );
        }

        const active = state.index === index;
        const color = active ? AppColors.primary : AppColors.ink;
        return (
          <Pressable
            key={route.key}
            testID={item.key}
            accessibilityRole="tab"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: active }}
            onPress={() => {
              const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
              if (!active && !event.defaultPrevented) navigation.navigate(route.name);
            }}
            style={styles.item}
          >
            <MaterialCommunityIcons name={item.icon} size={AppTokens.iconSize} color={color} />
            <Text style={[active ? AppTypography.navLabelActive : AppTypography.navLabel, { color }]} numberOfLines={1}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "stretch",
    backgroundColor: AppColors.surface,
    borderTopColor: AppColors.ink,
    borderTopWidth: AppTokens.borderWidth,
  },
  item: { flex: 1, alignItems: "center", justifyContent: "center", gap: AppTokens.gapXs },
});
