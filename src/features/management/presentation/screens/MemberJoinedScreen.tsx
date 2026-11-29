import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PrimaryButton, SecondaryButton } from "@/src/core/components/Buttons";
import { HomeButton } from "@/src/core/components/HomeButton";
import { MemberAvatar } from "@/src/core/components/MemberAvatar";
import { PaperCard } from "@/src/core/components/PaperCard";
import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { joinedLine } from "../applicantLine";

// «¡Ana se ha unido a tu proyecto!», despues de aceptar una postulacion.
export default function MemberJoinedScreen() {
  const { project, application } = useRoute<RouteProp<RootStackParamList, "MemberJoined">>().params;
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const firstName = application.applicantName.trim().split(/\s+/)[0] || "La persona";

  return (
    <SafeAreaView edges={["top", "bottom"]} testID={MemberJoinedScreen.key} style={styles.screen}>
      <View style={styles.home}>
        <HomeButton />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.circle}>
          <MaterialIcons name="check" size={AppTokens.joinedIconSize} color={AppColors.white} />
        </View>
        <Text accessibilityRole="header" style={styles.title}>{`¡${firstName} se ha unido a tu proyecto!`}</Text>
        <Text style={styles.subtitle}>Ahora forma parte de tu equipo.</Text>
        <PaperCard margin={styles.card}>
          <View style={styles.person}>
            <MemberAvatar name={application.applicantName} size="large" />
            <View style={styles.flex}>
              <Text style={AppTypography.titleMedium}>{application.applicantName}</Text>
              <Text style={AppTypography.bodySmall}>{joinedLine(application)}</Text>
            </View>
          </View>
        </PaperCard>
        {/* Vuelven a la pantalla que ya estaba abierta, si lo estaba. */}
        <PrimaryButton
          testID={MemberJoinedScreen.teamKey}
          label="Ver equipo"
          onPress={() => navigation.popTo("Workspace", { project })}
        />
        <SecondaryButton
          testID={MemberJoinedScreen.applicantsKey}
          label="Seguir revisando solicitudes"
          onPress={() => navigation.popTo("Applicants", { project })}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

MemberJoinedScreen.key = "MemberJoinedPage";
MemberJoinedScreen.teamKey = "MemberJoinedPage.team";
MemberJoinedScreen.applicantsKey = "MemberJoinedPage.applicants";

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: AppColors.background },
  home: { alignSelf: "flex-end", paddingHorizontal: AppTokens.screenPadding, paddingTop: AppTokens.gapL },
  content: {
    paddingLeft: AppTokens.screenPadding,
    paddingRight: AppTokens.screenPadding + AppTokens.shadowOffset,
    paddingBottom: AppTokens.gapXl,
    gap: AppTokens.gapM,
  },
  circle: {
    alignSelf: "center",
    width: AppTokens.joinedCircleSize,
    height: AppTokens.joinedCircleSize,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AppColors.primary,
    borderRadius: AppTokens.pillRadius,
  },
  title: { ...AppTypography.screenTitle, textAlign: "center", marginTop: AppTokens.gapM },
  subtitle: { ...AppTypography.bodyLarge, color: AppColors.muted, textAlign: "center" },
  card: { marginLeft: 0, marginRight: 0, marginTop: AppTokens.gapM, marginBottom: AppTokens.gapXl },
  person: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapM },
});
