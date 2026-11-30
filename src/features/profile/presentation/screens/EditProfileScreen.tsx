import { useNavigation, usePreventRemove } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { skills as skillCatalog } from "@/src/core/catalogs";
import { BottomSheet } from "@/src/core/components/BottomSheet";
import { PrimaryButton, SecondaryButton } from "@/src/core/components/Buttons";
import { ErrorState } from "@/src/core/components/EmptyState";
import { FooterBar } from "@/src/core/components/FooterBar";
import { SelectableChip } from "@/src/core/components/Pill";
import { ScreenHeader } from "@/src/core/components/ScreenHeader";
import { TextField } from "@/src/core/components/TextField";
import { useSnackbar } from "@/src/core/feedback/SnackbarProvider";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { isStudent, Profile } from "../../domain/entities/Profile";
import { ProfileFailure } from "../../domain/ProfileFailure";
import { ProfileEdits } from "../../domain/entities/ProfileEdits";
import { useProfile } from "../context/ProfileContext";

// Los mismos topes del registro.
const BIO_MAX_LENGTH = 200;
const SEMESTERS = Array.from({ length: 12 }, (_, i) => i + 1);

// Editar perfil: descripcion, habilidades y, si es estudiante, semestre. Se
// abre con el lapiz de Mi Perfil. Lo editado vale en toda la app; lo ya
// guardado en otras tablas (postulaciones enviadas) no cambia.
export default function EditProfileScreen() {
  const { profile, isLoading, isFresh, refresh, saveEdits } = useProfile();
  // El formulario arranca con lo que dice Roble al abrir.
  const [initial, setInitial] = useState<Profile | null>(null);
  if (initial == null && profile != null && isFresh) setInitial(profile);

  return (
    <SafeAreaView edges={["top"]} testID={EditProfileScreen.key} style={styles.screen}>
      <ScreenHeader title="Editar perfil" />
      {initial ? (
        <Form initial={initial} onSave={saveEdits} />
      ) : isLoading || profile != null ? (
        <View style={styles.center}>
          <ActivityIndicator color={AppColors.primary} size="large" />
        </View>
      ) : (
        <ErrorState title="No pudimos cargar tu perfil" onRetry={refresh} />
      )}
    </SafeAreaView>
  );
}

function Form({ initial, onSave }: { initial: Profile; onSave: (edits: ProfileEdits) => Promise<void> }) {
  const navigation = useNavigation();
  const snackbar = useSnackbar();
  const student = isStudent(initial);

  const [bio, setBio] = useState(initial.bio ?? "");
  const [skills, setSkills] = useState(initial.skills);
  const [semester, setSemester] = useState(initial.semester);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  // La salida que quedo en espera de la confirmacion.
  const [leaving, setLeaving] = useState<(() => void) | null>(null);

  const changed =
    bio.trim() !== (initial.bio ?? "") ||
    [...skills].sort().join("|") !== [...initial.skills].sort().join("|") ||
    semester !== initial.semester;
  const valid = skills.length > 0 && (!student || semester > 0);

  usePreventRemove(changed && !saved, ({ data }) => setLeaving(() => () => navigation.dispatch(data.action)));
  useEffect(() => {
    if (saved) navigation.goBack();
  }, [saved, navigation]);

  const submit = async () => {
    setSaving(true);
    try {
      await onSave({ bio: bio.trim(), skills, semester: student ? semester : null });
      snackbar("Guardamos los cambios de tu perfil.");
      setSaved(true);
    } catch (e) {
      // El motivo que dio Roble («Tu cuenta no puede hacer esto.»), si lo hay.
      snackbar(`No pudimos guardar los cambios. ${e instanceof ProfileFailure ? e.message : "Inténtalo de nuevo."}`);
    } finally {
      setSaving(false);
    }
  };

  const toggle = (skill: string) =>
    setSkills((prev) => (prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]));

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <TextField
          testID={EditProfileScreen.bioKey}
          label="Descripción"
          placeholder="Cuéntanos algo más sobre ti (intereses, metas, etc...)"
          multiline
          maxLength={BIO_MAX_LENGTH}
          value={bio}
          onChangeText={setBio}
        />

        <View style={styles.section}>
          <Text style={AppTypography.labelLarge}>Habilidades</Text>
          <View style={styles.chips}>
            {skillCatalog.map((skill) => (
              <SelectableChip
                key={skill}
                testID={EditProfileScreen.skillKey(skill)}
                label={skill}
                selected={skills.includes(skill)}
                onPress={() => toggle(skill)}
              />
            ))}
          </View>
          {skills.length === 0 ? <Text style={styles.error}>Elige al menos una habilidad.</Text> : null}
        </View>

        {student ? (
          <View style={styles.section}>
            <Text style={AppTypography.labelLarge}>Semestre</Text>
            <View style={styles.chips}>
              {SEMESTERS.map((n) => (
                <SelectableChip
                  key={n}
                  testID={EditProfileScreen.semesterKey(n)}
                  label={String(n)}
                  selected={semester === n}
                  onPress={() => setSemester(n)}
                />
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>

      <FooterBar>
        <PrimaryButton
          testID={EditProfileScreen.saveKey}
          label="Guardar cambios"
          loading={saving}
          disabled={!changed || !valid}
          onPress={submit}
        />
      </FooterBar>

      <BottomSheet
        confirmation
        visible={leaving != null}
        onDismiss={() => setLeaving(null)}
        title="¿Salir sin guardar?"
        message="Se perderán los cambios que hiciste en tu perfil."
      >
        <PrimaryButton
          testID={EditProfileScreen.discardKey}
          label="Sí, salir"
          onPress={() => {
            setLeaving(null);
            leaving?.();
          }}
        />
        <SecondaryButton label="Seguir editando" onPress={() => setLeaving(null)} />
      </BottomSheet>
    </KeyboardAvoidingView>
  );
}

EditProfileScreen.key = "EditProfilePage";
EditProfileScreen.bioKey = "EditProfilePage.bio";
EditProfileScreen.saveKey = "EditProfilePage.save";
EditProfileScreen.discardKey = "EditProfilePage.discard";
EditProfileScreen.skillKey = (skill: string) => `EditProfilePage.skill.${skill}`;
EditProfileScreen.semesterKey = (n: number) => `EditProfilePage.semester.${n}`;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  scroll: {
    paddingHorizontal: AppTokens.screenPadding,
    paddingTop: AppTokens.gapS,
    paddingBottom: AppTokens.gapXl,
    gap: AppTokens.sectionGap,
  },
  section: { gap: AppTokens.gapM },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: AppTokens.chipGap },
  error: { ...AppTypography.bodySmall, color: AppColors.orange },
});
