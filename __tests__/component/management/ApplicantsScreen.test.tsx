import { RejectSheet } from "@/src/features/management/presentation/components/RejectSheet";
import { fireEvent, screen, waitFor } from "@testing-library/react-native";

import { DummyData } from "@/src/core/data/dummyData";
import { createLocalContainer } from "@/src/core/di/localContainer";
import { TOKENS } from "@/src/core/di/tokens";
import { Application, newApplication } from "@/src/features/application/domain/entities/Application";
import { ApplicationRepository } from "@/src/features/application/domain/repositories/ApplicationRepository";
import { AuthRepository } from "@/src/features/auth/domain/repositories/AuthRepository";
import ApplicantsScreen from "@/src/features/management/presentation/screens/ApplicantsScreen";
import ApplicantProfileScreen from "@/src/features/management/presentation/screens/ApplicantProfileScreen";
import MemberJoinedScreen from "@/src/features/management/presentation/screens/MemberJoinedScreen";
import { Profile } from "@/src/features/profile/domain/entities/Profile";
import { ProfileRepository } from "@/src/features/profile/domain/repositories/ProfileRepository";
import { Project, newProject } from "@/src/features/project/domain/entities/Project";
import { ProjectRepository } from "@/src/features/project/domain/repositories/ProjectRepository";
import { fake } from "@/__tests__/support/fake";
import { renderScreen } from "@/__tests__/support/renderScreen";

describe("ApplicantsScreen (applicants_page_test.dart y Kora 18K)", () => {
  function renderApplicants({
    project,
    profile,
    apps = [],
    userId = "u1",
  }: {
    project: Project;
    profile?: Profile;
    apps?: Application[];
    userId?: string;
  }) {
    const currentProfile: Profile = profile ?? {
      id: userId,
      fullName: "Carlos Ruidíaz",
      academicProgram: "Ingeniería de Sistemas",
      semester: 8,
      skills: [],
      bio: null,
    };

    const appsList = [...apps];
    let currentProject = { ...project };

    const appRepo = fake<ApplicationRepository>({
      getApplicationsFor: async (pid) => appsList.filter((a) => a.projectId === pid),
      getMyApplications: async () => [],
      decide: async (id, decision) => {
        const found = appsList.find((a) => a.id === id);
        if (found) found.status = decision;
      },
    });

    const projectRepo = fake<ProjectRepository>({
      getProjects: async () => [currentProject],
      addMember: async (pid) => {
        if (currentProject.id === pid) currentProject.currentMembers++;
      },
      closeRecruitment: async (pid) => {
        if (currentProject.id === pid) currentProject.recruitmentOpen = false;
      },
    });

    const profileRepo = fake<ProfileRepository>({
      getCurrentProfile: async () => currentProfile,
    });

    const authRepo = fake<AuthRepository>({
      restoreSession: async () => ({ userId, email: "carlos@uninorte.edu.co", name: "Carlos" }),
      onSessionExpired: () => () => {},
      login: async () => ({ userId, email: "carlos@uninorte.edu.co", name: "Carlos" }),
      logout: async () => {},
    });

    const container = createLocalContainer(new DummyData({ latencyMs: 0 }))
      .register(TOKENS.ApplicationRepo, appRepo)
      .register(TOKENS.ProfileRepo, profileRepo)
      .register(TOKENS.ProjectRepo, projectRepo)
      .register(TOKENS.AuthRepo, authRepo);

    return {
      render: () => renderScreen(ApplicantsScreen, container, {
        params: { project: currentProject },
        routes: { MemberJoined: MemberJoinedScreen, ApplicantProfile: ApplicantProfileScreen },
      }),
      appsList,
      getProject: () => currentProject,
    };
  }

  const baseProject = newProject({
    id: "p1",
    title: "App de movilidad sostenible",
    problem: "",
    description: "",
    stage: "prototype",
    academicProgram: "Diseño Industrial",
    currentMembers: 4,
    maxMembers: 6,
    skillsWanted: ["Diseño UX"],
    leaderId: "u1",
    recruitmentOpen: true,
  });

  it("el proyecto sin postulantes muestra el estado vacio", async () => {
    const { render } = renderApplicants({ project: baseProject, apps: [] });
    render();

    expect(await screen.findByText("Todavía no hay postulantes.")).toBeTruthy();
    // El conteo va en el chip «Pendientes (0)»; ya no se repite debajo.
    expect(screen.getByText("Pendientes (0)")).toBeTruthy();
  });

  it("quien no lidera el proyecto no puede gestionarlo", async () => {
    const notLeaderProject = { ...baseProject, leaderId: "otro_usuario" };
    const { render } = renderApplicants({ project: notLeaderProject });
    render();

    expect(
      await screen.findByText(
        "No tienes permiso para gestionar los postulantes de este proyecto: solo el líder puede hacerlo.",
      ),
    ).toBeTruthy();
  });

  it("muestra postulantes con sus iniciales, habilidades y mensaje entre comillas", async () => {
    const app = newApplication({
      id: "a1",
      projectId: "p1",
      applicantId: "u2",
      applicantName: "Daniela Cárdenas",
      applicantProgram: "Diseño Industrial",
      applicantSemester: 7,
      skillsOffered: ["Diseño UX", "Investigación"],
      status: "pending",
      message: "Ya hice pruebas de usabilidad en otro proyecto.",
    });

    const { render } = renderApplicants({ project: baseProject, apps: [app] });
    render();

    expect(await screen.findByText("Daniela Cárdenas")).toBeTruthy();
    expect(screen.getByText("DC")).toBeTruthy();
    expect(screen.getByText("Diseño Industrial · 7.º semestre")).toBeTruthy();
    expect(screen.getByText("Diseño UX")).toBeTruthy();
    expect(screen.getByText("Investigación")).toBeTruthy();
    expect(screen.getByText("“Ya hice pruebas de usabilidad en otro proyecto.”")).toBeTruthy();
  });

  it("los dos botones llaman a aceptar y rechazar", async () => {
    const app = newApplication({
      id: "a1",
      projectId: "p1",
      applicantId: "u2",
      applicantName: "Daniela Cárdenas",
      applicantProgram: "Diseño Industrial",
      applicantSemester: 7,
      skillsOffered: [],
      status: "pending",
    });

    const { render, appsList } = renderApplicants({ project: baseProject, apps: [app] });
    render();

    const acceptBtn = await screen.findByTestId("Accept_a1");
    fireEvent.press(acceptBtn);

    await waitFor(() => {
      expect(appsList[0].status).toBe("accepted");
    });
    expect(await screen.findByText("¡Daniela se ha unido a tu proyecto!")).toBeTruthy();
  });

  const pendiente = (id: string, applicantName: string) =>
    newApplication({
      id,
      projectId: "p1",
      applicantId: `u_${id}`,
      applicantName,
      applicantProgram: "Diseño Industrial",
      applicantSemester: 7,
      skillsOffered: [],
    });

  it("los filtros separan las pendientes de las aceptadas", async () => {
    const aceptada = { ...pendiente("a2", "Andrés Peña"), status: "accepted" as const };
    const { render } = renderApplicants({ project: baseProject, apps: [pendiente("a1", "Daniela Cárdenas"), aceptada] });
    render();

    expect(await screen.findByText("Daniela Cárdenas")).toBeTruthy();
    expect(screen.queryByText("Andrés Peña")).toBeNull();
    fireEvent.press(screen.getByTestId(ApplicantsScreen.filterKey("accepted")));
    expect(screen.getByText("Andrés Peña")).toBeTruthy();
    expect(screen.queryByText("Daniela Cárdenas")).toBeNull();
  });

  it("quien no es estudiante no muestra semestre", async () => {
    const docente = { ...pendiente("a1", "Laura Gil"), applicantProgram: "Ingeniería", applicantSemester: 0 };
    const { render } = renderApplicants({ project: baseProject, apps: [docente] });
    render();

    expect(await screen.findByText("Ingeniería")).toBeTruthy();
    expect(screen.queryByText(/semestre/)).toBeNull();
    fireEvent.press(screen.getByTestId("Accept_a1"));
    expect(await screen.findByText("¡Laura se ha unido a tu proyecto!")).toBeTruthy();
    expect(screen.queryByText(/Estudiante de/)).toBeNull();
  });

  it("con el equipo lleno no se puede aceptar", async () => {
    const { render, appsList } = renderApplicants({
      project: { ...baseProject, currentMembers: 6 },
      apps: [pendiente("a1", "Daniela Cárdenas")],
    });
    render();

    const accept = await screen.findByTestId("Accept_a1");
    expect(accept.props.accessibilityState.disabled).toBe(true);
    fireEvent.press(accept);
    expect(appsList[0].status).toBe("pending");
    expect(screen.getByTestId("Reject_a1").props.accessibilityState.disabled).toBe(false);
  });

  it("el perfil del solicitante deja rechazar", async () => {
    const { render, appsList } = renderApplicants({ project: baseProject, apps: [pendiente("a1", "Daniela Cárdenas")] });
    render();

    fireEvent.press(await screen.findByTestId(ApplicantsScreen.openKey("a1")));
    expect(await screen.findByText("Solicitante")).toBeTruthy();
    const reject = () => screen.getByTestId(ApplicantProfileScreen.rejectKey);
    await waitFor(() => expect(reject().props.accessibilityState.disabled).toBe(false));
    fireEvent.press(reject());
    // Rechazar pide confirmación.
    expect(appsList[0].status).toBe("pending");
    fireEvent.press(await screen.findByTestId(RejectSheet.confirmKey));
    await waitFor(() => expect(appsList[0].status).toBe("rejected"));
  });

  it("cerrar reclutamiento pide confirmacion y actualiza", async () => {
    const { render, getProject } = renderApplicants({ project: baseProject, apps: [] });
    render();

    const closeBtn = await screen.findByTestId(ApplicantsScreen.closeRecruitmentButtonKey);
    fireEvent.press(closeBtn);

    const confirmBtn = await screen.findByTestId(ApplicantsScreen.confirmCloseRecruitmentButtonKey);
    fireEvent.press(confirmBtn);

    await waitFor(() => {
      expect(getProject().recruitmentOpen).toBe(false);
    });
  });
});

