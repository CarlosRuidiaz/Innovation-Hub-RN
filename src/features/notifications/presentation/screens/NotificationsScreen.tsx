import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React, { useCallback, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { EmptyState, ErrorState } from "@/src/core/components/EmptyState";
import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { AppNotification } from "../../domain/entities/AppNotification";
import { NotificationCard } from "../components/NotificationCard";
import { useNotifications } from "../context/NotificationsContext";

// La pestaña Notificaciones (T13, Figma «Notificaciones» y «Notificaciones ·
// todo leído»): el titulo en Fraunces con «Marcar todo como leído» (o «Todo
// leído») a la derecha y los avisos, del mas nuevo al mas viejo. Tocar uno
// lleva a donde paso.
export default function NotificationsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const vm = useNotifications();
  const [refreshing, setRefreshing] = useState(false);

  const { load } = vm;
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  }, [load]);

  const open = (n: AppNotification) => {
    const project = n.project;
    switch (n.kind) {
      case "newApplicant":
        return navigation.navigate("Applicants", { project });
      case "comment":
        return navigation.navigate("ProjectComments", { project });
      case "reply":
        return navigation.navigate("IdeaComments", { project });
      case "left":
        return navigation.navigate("Workspace", { project });
      case "task":
        return navigation.navigate("Workspace", { project, tab: "tasks" });
      case "feedback":
        return navigation.navigate("PrototypeDetail", { project });
      default:
        return navigation.navigate("ProjectDetail", { project });
    }
  };

  const allRead = vm.unreadCount === 0;

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen} testID={NotificationsScreen.key}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>
          Notificaciones
        </Text>
        {vm.items.length > 0 ? (
          allRead ? (
            <Text style={styles.allRead}>Todo leído</Text>
          ) : (
            <Pressable
              testID={NotificationsScreen.markAllKey}
              accessibilityRole="button"
              hitSlop={AppTokens.gapS}
              onPress={vm.markAllRead}
            >
              <Text style={styles.markAll}>Marcar todo como leído</Text>
            </Pressable>
          )
        ) : null}
      </View>
      {vm.isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={AppColors.primary} />
        </View>
      ) : (
        <FlatList
          data={vm.items}
          keyExtractor={(n) => n.id}
          contentContainerStyle={vm.items.length === 0 ? styles.emptyContent : styles.list}
          ItemSeparatorComponent={Separator}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[AppColors.primary]} tintColor={AppColors.primary} />
          }
          renderItem={({ item }) => <NotificationCard notification={item} unread={vm.isUnread(item)} onPress={() => open(item)} />}
          ListEmptyComponent={
            vm.error.length > 0 ? (
              <ErrorState title={vm.error} onRetry={load} testID={NotificationsScreen.errorKey} />
            ) : (
              <EmptyState
                icon="notifications-none"
                title="Todavía no tienes notificaciones"
                message="Aquí verás cuando te acepten en un proyecto, comenten tus ideas o publiquen avances los proyectos que sigues."
                testID={NotificationsScreen.emptyKey}
              />
            )
          }
        />
      )}
    </SafeAreaView>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

NotificationsScreen.key = "NotificationsView";
NotificationsScreen.markAllKey = "NotificationsView.markAll";
NotificationsScreen.emptyKey = "NotificationsView.empty";
NotificationsScreen.errorKey = "NotificationsView.error";

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: AppTokens.gapM,
    paddingHorizontal: AppTokens.screenPadding,
    paddingTop: AppTokens.gapL,
    paddingBottom: AppTokens.gapM,
  },
  title: AppTypography.headlineSmall,
  markAll: { ...AppTypography.small, color: AppColors.primary },
  allRead: AppTypography.small,
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  list: { paddingHorizontal: AppTokens.screenPadding, paddingTop: AppTokens.gapXs, paddingBottom: AppTokens.gapXl },
  emptyContent: { flexGrow: 1 },
  separator: { height: AppTokens.notificationGap },
});
