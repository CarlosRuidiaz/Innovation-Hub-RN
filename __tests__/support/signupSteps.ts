import { fireEvent, screen } from "@testing-library/react-native";

import { AppCatalogs } from "@/src/core/catalogs";
import CompleteProfileScreen from "@/src/features/auth/presentation/screens/CompleteProfileScreen";
import SignupScreen from "@/src/features/auth/presentation/screens/SignupScreen";

// Los pasos del registro KORA, para no repetirlos en cada prueba.

export async function writeCredentials(email: string, password: string, confirmation = password, acceptTerms = true) {
  fireEvent.changeText(await screen.findByTestId(SignupScreen.emailFieldKey), email);
  fireEvent.changeText(screen.getByTestId(SignupScreen.passwordFieldKey), password);
  fireEvent.changeText(screen.getByTestId(SignupScreen.confirmationFieldKey), confirmation);
  if (acceptTerms) fireEvent.press(screen.getByTestId(SignupScreen.termsKey));
}

export function pressContinue() {
  fireEvent.press(screen.getByTestId(CompleteProfileScreen.continueButtonKey));
}

// Un estudiante: los pasos 1 a 5. Deja la pantalla en el paso 6, la foto.
export async function fillStudentProfile({
  name = "Ana García",
  program = AppCatalogs.programSystems,
  semester = 4,
  skills = [AppCatalogs.skillPython, AppCatalogs.skillUx],
  bio,
}: { name?: string; program?: string; semester?: number; skills?: string[]; bio?: string } = {}) {
  fireEvent.changeText(await screen.findByTestId(CompleteProfileScreen.nameFieldKey), name);
  pressContinue();
  fireEvent.press(await screen.findByTestId(CompleteProfileScreen.roleKey("student")));
  pressContinue();
  fireEvent.press(await screen.findByTestId(CompleteProfileScreen.detailKey("program")));
  fireEvent.press(await screen.findByTestId(CompleteProfileScreen.detailKey(`program-${program}`)));
  fireEvent.press(screen.getByTestId(CompleteProfileScreen.semesterKey(semester)));
  pressContinue();
  for (const s of skills) fireEvent.press(await screen.findByTestId(CompleteProfileScreen.skillChipKey(s)));
  pressContinue();
  const bioField = await screen.findByTestId(CompleteProfileScreen.bioFieldKey);
  if (bio != null) fireEvent.changeText(bioField, bio);
  pressContinue();
  await screen.findByTestId(CompleteProfileScreen.skipPhotoKey);
}
