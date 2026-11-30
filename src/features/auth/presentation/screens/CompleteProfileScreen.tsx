import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import { Image, Keyboard, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { BackButton } from "@/src/core/components/BackButton";
import { PrimaryButton } from "@/src/core/components/Buttons";
import { SelectableChip } from "@/src/core/components/Pill";
import { TextField } from "@/src/core/components/TextField";
import {
  academicPrograms,
  departments,
  graduationYears,
  organizationSectors,
  organizationTypes,
  ProfileRoleKey,
  profileRoles,
  skills as skillCatalog,
  workTenures,
} from "@/src/core/catalogs";
import { useSnackbar } from "@/src/core/feedback/SnackbarProvider";
import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { noFocusOutline } from "@/src/core/components/noFocusOutline";
import { AuthHeader } from "../components/AuthHeader";
import { AuthScaffold, TextLink } from "../components/AuthScaffold";
import { OptionButton } from "../components/OptionButton";
import { SelectField } from "../components/SelectField";
import { AuthField } from "../../domain/AuthFailure";
import { SignUpProfile, useSession } from "../context/SessionContext";
import { emailError, newPasswordError } from "../validators";

const BIO_MAX_LENGTH = 200;
const SEMESTERS = Array.from({ length: 12 }, (_, i) => i + 1);
const LAST_STEP = 6;

// Las respuestas del paso 3, según el rol. Cada clave es un campo de Figma.
type Details = Record<string, string>;

// Lo que pide cada rol en el paso 3, con el mensaje de cada campo vacio.
const ROLE_FIELDS: Record<ProfileRoleKey, Details> = {
  student: { program: "Elige tu carrera", semester: "Elige tu semestre" },
  teacher: { department: "Elige tu departamento", subjects: "Escribe las materias que impartes" },
  worker: {
    company: "Falta el nombre de tu empresa",
    position: "Falta tu cargo",
    tenure: "Elige cuánto tiempo llevas en la empresa",
  },
  organization: {
    organization: "Falta el nombre de tu organización",
    sector: "Elige el sector",
    organizationType: "Elige el tipo de organización",
    position: "Falta tu cargo",
  },
  graduate: {
    program: "Elige tu carrera",
    graduationYear: "Elige el año en que te graduaste",
    position: "Falta tu cargo",
  },
};

// El perfil por pasos (Figma, «Tarea 2 · Completar el perfil según el rol»):
// 1 nombre, 2 rol, 3 lo que corresponde al rol, 4 habilidades, 5 información
// adicional y 6 foto. Al terminar el paso 6 se crea la cuenta con todo junto,
// credenciales incluidas: el perfil viaja en el `extra`, y `extra` solo se
// manda al crearla. «¡Todo listo!» y la bienvenida a la comunidad ya son de la
// app con sesión.
//
// Las habilidades y la carrera salen de los catálogos y no de texto libre: si
// cada quien escribe su variante, el emparejamiento con los proyectos se rompe.
export default function CompleteProfileScreen() {
  const { params } = useRoute<RouteProp<RootStackParamList, "CompleteProfile">>();
  const navigation = useNavigation();
  const session = useSession();
  const snackbar = useSnackbar();

  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [role, setRole] = useState<ProfileRoleKey | null>(null);
  const [details, setDetails] = useState<Details>({});
  const [semester, setSemester] = useState<number | null>(null);
  const [chosenSkills, setChosenSkills] = useState<string[]>([]);
  const [bio, setBio] = useState("");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  // Se intento seguir en este paso: desde ahi se ve lo que falta.
  const [attempted, setAttempted] = useState(false);
  // Un dato de «Crear cuenta» que el servidor rechazo (el correo repetido solo
  // se sabe al crearla). Se corrige aqui, sin perder los pasos ya llenos.
  const [email, setEmail] = useState(params.email);
  const [password, setPassword] = useState(params.password);
  const [rejected, setRejected] = useState<{ field: Exclude<AuthField, "session">; value: string; message: string } | null>(null);

  const setDetail = (key: string, value: string) => setDetails((d) => ({ ...d, [key]: value }));

  const stepProblems = (): Details => {
    switch (step) {
      case 1:
        return name.trim() ? {} : { name: "Escribe tu nombre completo" };
      case 2:
        return role ? {} : { role: "Elige tu rol" };
      case 3: {
        const answers: Details = { ...details, semester: semester == null ? "" : String(semester) };
        const fields = role ? Object.entries(ROLE_FIELDS[role]) : [];
        return Object.fromEntries(fields.filter(([key]) => !(answers[key] ?? "").trim()));
      }
      case 4:
        return chosenSkills.length > 0 ? {} : { skills: "Elige al menos una habilidad" };
      default:
        return {};
    }
  };
  const problems = stepProblems();
  const errors: Details = attempted ? problems : {};

  const goTo = (target: number) => {
    setAttempted(false);
    setStep(target);
  };

  const rejectedValue = rejected?.field === "email" ? email : password;
  const rejectedError = (() => {
    if (!rejected) return null;
    if (rejectedValue === rejected.value) return rejected.message;
    return rejected.field === "email" ? emailError(email) : newPasswordError(password);
  })();

  const toggleSkill = (skill: string) =>
    setChosenSkills((current) => (current.includes(skill) ? current.filter((s) => s !== skill) : [...current, skill]));

  const back = () => {
    if (rejected) setRejected(null);
    else if (step === 1) navigation.goBack();
    else goTo(step - 1);
  };

  // Programa y semestre son los campos que ya lee Flutter: cada rol pone ahí
  // lo que más se le parece (la carrera, el departamento, la empresa o la
  // organización). El resto va en `roleDetails`.
  const buildProfile = (): SignUpProfile => {
    const program = (() => {
      switch (role) {
        case "teacher":
          return details.department;
        case "worker":
          return details.company;
        case "organization":
          return details.organization;
        default:
          return details.program;
      }
    })();
    const { program: _p, ...rest } = details;
    return {
      name,
      academicProgram: (program ?? "").trim(),
      semester: role === "student" && semester != null ? semester : 0,
      skills: [...chosenSkills],
      bio,
      role,
      roleDetails: rest,
      photoUri,
    };
  };

  const createAccount = async () => {
    Keyboard.dismiss();
    const created = await session.signUp(email.trim(), password, buildProfile());
    // Si se creo, la puerta de sesion abre la app en «¡Todo listo!».
    if (created) return;
    const field = session.lastErrorField();
    if (field === "session") {
      snackbar(session.lastError(), { title: "Cuenta creada" });
      navigation.navigate("Login");
    } else if (field) setRejected({ field, value: field === "email" ? email : password, message: session.lastError() });
    else snackbar(session.lastError(), { title: "Crear cuenta" });
  };

  const next = () => {
    Keyboard.dismiss();
    if (rejected) {
      if (!rejectedError) createAccount();
      return;
    }
    setAttempted(true);
    if (Object.keys(problems).length > 0) return;
    if (step === LAST_STEP) createAccount();
    else goTo(step + 1);
  };

  const pickPhoto = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], quality: 0.7 });
      if (!result.canceled && result.assets.length > 0) setPhotoUri(result.assets[0].uri);
    } catch {
      snackbar("No pudimos abrir tus fotos.");
    }
  };

  return (
    <AuthScaffold testID={CompleteProfileScreen.key} contentStyle={styles.content}>
      <View style={styles.top}>
        <BackButton round onPress={back} testID={CompleteProfileScreen.backButtonKey} />
        <Text testID={CompleteProfileScreen.stepKey} style={styles.counter}>
          Paso {step} de {LAST_STEP}
        </Text>
      </View>

      <View style={styles.body}>
        {rejected ? (
          <>
            <AuthHeader
              centered
              title={rejected.field === "email" ? "Revisa tu correo" : "Revisa tu contraseña"}
              subtitle="Corrígelo para crear tu cuenta. Lo demás que llenaste se conserva."
            />
            <TextField
              testID={CompleteProfileScreen.rejectedFieldKey}
              label={rejected.field === "email" ? "Correo electrónico" : "Contraseña"}
              keyboardType={rejected.field === "email" ? "email-address" : undefined}
              autoCapitalize="none"
              secureTextEntry={rejected.field === "password"}
              value={rejectedValue}
              onChangeText={rejected.field === "email" ? setEmail : setPassword}
              onSubmitEditing={next}
              error={rejectedError}
            />
          </>
        ) : null}

        {!rejected && step === 1 ? (
          <>
            <AuthHeader centered title="¿Cómo te llamas?" subtitle="Ingresa tu nombre completo para comenzar" />
            <TextField
              testID={CompleteProfileScreen.nameFieldKey}
              label="Nombre completo"
              placeholder="Ej: Ana García"
              autoCapitalize="words"
              value={name}
              onChangeText={setName}
              onSubmitEditing={next}
              error={errors.name}
            />
          </>
        ) : null}

        {!rejected && step === 2 ? (
          <>
            <AuthHeader centered title="¿Cuál es tu rol?" subtitle="Selecciona la opción que mejor te describa" />
            <View style={styles.options}>
              {profileRoles.map((r) => (
                <OptionButton
                  key={r.key}
                  testID={CompleteProfileScreen.roleKey(r.key)}
                  label={r.label}
                  selected={role === r.key}
                  onPress={() => {
                    if (role !== r.key) {
                      setDetails({});
                      setSemester(null);
                    }
                    setRole(r.key);
                  }}
                />
              ))}
            </View>
            <FieldError message={errors.role} />
          </>
        ) : null}

        {!rejected && step === 3 ? <RoleStep errors={errors} role={role} details={details} setDetail={setDetail} semester={semester} setSemester={setSemester} /> : null}

        {!rejected && step === 4 ? (
          <>
            <AuthHeader
              centered
              title="¿Cuáles son tus habilidades?"
              subtitle="Selecciona las opciones que mejor te describen. Así te mostramos proyectos que buscan lo que sabes hacer."
            />
            <View style={styles.chips}>
              {skillCatalog.map((s) => (
                <SelectableChip
                  key={s}
                  testID={CompleteProfileScreen.skillChipKey(s)}
                  label={s}
                  selected={chosenSkills.includes(s)}
                  onPress={() => toggleSkill(s)}
                />
              ))}
            </View>
            <FieldError message={errors.skills} />
          </>
        ) : null}

        {!rejected && step === 5 ? (
          <>
            <AuthHeader centered title="Información adicional" subtitle="Esto nos ayudará a personalizar tu experiencia" />
            <TextInput
              testID={CompleteProfileScreen.bioFieldKey}
              accessibilityLabel="Información adicional"
              placeholder="Cuéntanos algo más sobre ti (intereses, metas, etc...)"
              placeholderTextColor={AppColors.muted}
              selectionColor={AppColors.primary}
              multiline
              maxLength={BIO_MAX_LENGTH}
              value={bio}
              onChangeText={setBio}
              textAlignVertical="top"
              style={styles.bio}
            />
            <Text style={styles.bioCounter}>
              {bio.length}/{BIO_MAX_LENGTH}
            </Text>
          </>
        ) : null}

        {!rejected && step === 6 ? (
          <>
            <AuthHeader centered title="Agrega una foto de perfil" subtitle="Una foto hará que la comunidad te reconozca" />
            <View style={styles.photoBlock}>
              <Pressable
                testID={CompleteProfileScreen.photoKey}
                accessibilityRole="button"
                accessibilityLabel={photoUri ? "Cambiar foto" : "Elegir foto"}
                onPress={pickPhoto}
                style={styles.photo}
              >
                {photoUri ? (
                  <Image source={{ uri: photoUri }} style={styles.photoImage} />
                ) : (
                  <MaterialIcons name="person-outline" size={AppTokens.emptyIconSize} color={AppColors.primary} />
                )}
                <View style={styles.photoButton}>
                  <MaterialIcons name={photoUri ? "check" : "photo-camera"} size={AppTokens.iconSizeSmall} color={AppColors.white} />
                </View>
              </Pressable>
              <Pressable
                testID={CompleteProfileScreen.uploadPhotoKey}
                accessibilityRole="button"
                onPress={pickPhoto}
                style={styles.upload}
              >
                <Text style={styles.uploadLabel}>{photoUri ? "Cambiar foto" : "Subir foto"}</Text>
              </Pressable>
              {!photoUri ? (
                <TextLink
                  testID={CompleteProfileScreen.skipPhotoKey}
                  label="Omitir por ahora"
                  underline={false}
                  onPress={createAccount}
                  style={styles.skip}
                />
              ) : null}
            </View>
          </>
        ) : null}
      </View>

      <PrimaryButton
        testID={step === LAST_STEP ? CompleteProfileScreen.submitButtonKey : CompleteProfileScreen.continueButtonKey}
        label={step === LAST_STEP ? "Crear cuenta →" : "Continuar →"}
        loading={session.isLoading}
        onPress={next}
      />
    </AuthScaffold>
  );
}

// El mensaje de un grupo de opciones, como el de los campos de texto.
function FieldError({ message }: { message?: string }) {
  return message ? <Text style={styles.error}>{message}</Text> : null;
}

// El paso 3: lo que se pregunta depende del rol (Figma, «Perfil · 3 …»).
function RoleStep({
  errors,
  role,
  details,
  setDetail,
  semester,
  setSemester,
}: {
  errors: Details;
  role: ProfileRoleKey | null;
  details: Details;
  setDetail: (key: string, value: string) => void;
  semester: number | null;
  setSemester: (s: number) => void;
}) {
  const subtitle = "Esta información nos permitirá personalizar tu experiencia";
  const text = (key: string, label: string, placeholder: string) => (
    <TextField
      testID={CompleteProfileScreen.detailKey(key)}
      label={label}
      placeholder={placeholder}
      value={details[key] ?? ""}
      onChangeText={(v) => setDetail(key, v)}
      error={errors[key]}
    />
  );
  const select = (key: string, label: string, placeholder: string, options: readonly string[]) => (
    <SelectField
      testID={CompleteProfileScreen.detailKey(key)}
      label={label}
      placeholder={placeholder}
      value={details[key] || null}
      options={options}
      onChange={(v) => setDetail(key, v)}
      error={errors[key]}
    />
  );
  const tiles = (key: string, label: string, options: readonly string[]) => (
    <View style={styles.group}>
      <Text style={AppTypography.labelLarge}>{label}</Text>
      <View style={styles.tiles}>
        {options.map((o) => (
          <OptionButton
            key={o}
            shape="tile"
            testID={CompleteProfileScreen.detailKey(`${key}-${o}`)}
            label={o}
            selected={details[key] === o}
            onPress={() => setDetail(key, o)}
          />
        ))}
      </View>
      <FieldError message={errors[key]} />
    </View>
  );

  switch (role) {
    case "student":
      return (
        <>
          <AuthHeader centered title="Conozcamos tu formación" subtitle={subtitle} />
          <View style={styles.fields}>
            {select("program", "¿Qué carrera estudias?", "Selecciona tu carrera", academicPrograms)}
            <View style={styles.group}>
              <Text style={AppTypography.labelLarge}>¿En qué semestre estás?</Text>
              <View style={styles.semesters}>
                {SEMESTERS.map((n) => (
                  <OptionButton
                    key={n}
                    shape="cell"
                    testID={CompleteProfileScreen.semesterKey(n)}
                    label={String(n)}
                    selected={semester === n}
                    onPress={() => setSemester(n)}
                  />
                ))}
              </View>
              <FieldError message={errors.semester} />
            </View>
          </View>
        </>
      );
    case "teacher":
      return (
        <>
          <AuthHeader centered title="Conozcamos tu perfil docente" subtitle={subtitle} />
          <View style={styles.fields}>
            {select("department", "¿En qué departamento impartes clases?", "Selecciona tu departamento", departments)}
            {text("subjects", "¿Qué materias impartes o cuáles estás a cargo?", "Ej: Tipografía, Taller básico I, Portafolio...")}
          </View>
        </>
      );
    case "worker":
      return (
        <>
          <AuthHeader centered title="Conozcamos tu experiencia laboral" subtitle={subtitle} />
          <View style={styles.fields}>
            {text("company", "¿Cuál es el nombre de tu empresa?", "Escribe el nombre de la empresa")}
            {text("position", "¿Cuál es tu cargo?", "Escribe el nombre de tu cargo")}
            {tiles("tenure", "¿Cuánto tiempo llevas en esta empresa?", workTenures)}
          </View>
        </>
      );
    case "organization":
      return (
        <>
          <AuthHeader centered title="Conozcamos tu organización" subtitle={subtitle} />
          <View style={styles.fields}>
            {text("organization", "¿Cuál es el nombre de tu organización?", "Escribe el nombre de la empresa")}
            {select("sector", "¿En qué sector se encuentra?", "Selecciona un sector", organizationSectors)}
            {tiles("organizationType", "¿Cuál es el tipo de organización?", organizationTypes)}
            {text("position", "¿Cuál es tu cargo?", "Escribe tu cargo")}
          </View>
        </>
      );
    case "graduate":
      return (
        <>
          <AuthHeader centered title="Conozcamos tu trayectoria" subtitle={subtitle} />
          <View style={styles.fields}>
            {select("program", "¿Qué carrera estudiaste?", "Selecciona tu carrera", academicPrograms)}
            {select("graduationYear", "¿En qué año te graduaste?", "Selecciona el año", graduationYears())}
            {text("position", "¿Cuál es tu cargo?", "Escribe tu cargo")}
          </View>
        </>
      );
    default:
      return null;
  }
}

CompleteProfileScreen.key = "CompleteProfilePage";
CompleteProfileScreen.stepKey = "TextProfileStep";
CompleteProfileScreen.backButtonKey = "ButtonProfileBack";
CompleteProfileScreen.nameFieldKey = "TextFormFieldProfileName";
CompleteProfileScreen.rejectedFieldKey = "TextFormFieldProfileRejected";
CompleteProfileScreen.roleKey = (role: string) => `OptionProfileRole-${role}`;
CompleteProfileScreen.detailKey = (key: string) => `FieldProfileDetail-${key}`;
CompleteProfileScreen.semesterKey = (n: number) => `OptionProfileSemester-${n}`;
CompleteProfileScreen.bioFieldKey = "TextFormFieldProfileBio";
CompleteProfileScreen.skillChipKey = (skill: string) => `ChipProfileSkill-${skill}`;
CompleteProfileScreen.photoKey = "ButtonProfilePhoto";
CompleteProfileScreen.uploadPhotoKey = "ButtonProfileUploadPhoto";
CompleteProfileScreen.skipPhotoKey = "ButtonProfileSkipPhoto";
CompleteProfileScreen.continueButtonKey = "ButtonProfileContinue";
CompleteProfileScreen.submitButtonKey = "ButtonProfileSubmit";

const styles = StyleSheet.create({
  content: { justifyContent: "space-between" },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  counter: AppTypography.small,
  body: { flex: 1, paddingTop: AppTokens.gapL, paddingBottom: AppTokens.gapXl },
  error: { ...AppTypography.bodySmall, color: AppColors.orange, marginTop: AppTokens.gapS },
  options: { gap: AppTokens.gapM },
  fields: { gap: AppTokens.gapL },
  group: { gap: AppTokens.gapS },
  semesters: { flexDirection: "row", flexWrap: "wrap", gap: AppTokens.gapS },
  tiles: { flexDirection: "row", gap: AppTokens.gapS },
  chips: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: AppTokens.chipGap },
  bio: {
    ...noFocusOutline,
    ...AppTypography.bodyLarge,
    minHeight: AppTokens.bioAreaHeight,
    padding: AppTokens.fieldPadding,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    borderRadius: AppTokens.cardRadius,
  },
  bioCounter: { ...AppTypography.bodySmall, textAlign: "right", marginTop: AppTokens.gapXs },
  photoBlock: { alignItems: "center", gap: AppTokens.gapL },
  photo: {
    width: AppTokens.photoSize,
    height: AppTokens.photoSize,
    borderRadius: AppTokens.photoSize / 2,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.primary,
    borderWidth: AppTokens.borderWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  photoImage: { width: "100%", height: "100%", borderRadius: AppTokens.photoSize / 2 },
  photoButton: {
    position: "absolute",
    bottom: 0,
    alignSelf: "center",
    width: AppTokens.photoButtonSize,
    height: AppTokens.photoButtonSize,
    borderRadius: AppTokens.photoButtonSize / 2,
    backgroundColor: AppColors.primary,
    alignItems: "center",
    justifyContent: "center",
    transform: [{ translateY: AppTokens.photoButtonSize / 2 }],
  },
  upload: {
    alignSelf: "stretch",
    height: AppTokens.fieldHeight,
    marginTop: AppTokens.gapL,
    borderRadius: AppTokens.pillRadius,
    backgroundColor: AppColors.lavender,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  uploadLabel: { ...AppTypography.labelLarge, color: AppColors.primary },
  skip: { ...AppTypography.small, color: AppColors.accent },
});
