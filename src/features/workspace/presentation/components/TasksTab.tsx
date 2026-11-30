import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { SecondaryButton } from "@/src/core/components/Buttons";
import { Checkbox } from "@/src/core/components/Checkbox";
import { FooterBar } from "@/src/core/components/FooterBar";
import { MemberAvatar } from "@/src/core/components/MemberAvatar";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { Milestone } from "../../domain/entities/Milestone";
import { ProjectTask } from "../../domain/entities/ProjectTask";
import { dateOf } from "../format";
import { useWorkspace } from "../viewmodels/WorkspaceViewModelContext";
import { AddMilestoneSheet } from "./AddMilestoneSheet";
import { AddTaskSheet } from "./AddTaskSheet";
import { useRefreshControl } from "./refreshControl";

// Si falla, la casilla se queda como estaba, como en Flutter.
const quietly = (action: Promise<void>) => action.catch(() => undefined);

// Pestaña "Tareas": `tasks_tab.dart`. Los hitos, arriba, y las tareas del
// equipo, abajo. Solo el lider marca hitos y añade hitos; las tareas, todo el
// equipo.
export function TasksTab() {
  const vm = useWorkspace();
  const refreshControl = useRefreshControl(vm.reload);
  const [addingTask, setAddingTask] = useState(false);
  const [addingMilestone, setAddingMilestone] = useState(false);
  // La hoja del hito se vuelve a montar en cada apertura: arranca vacia y con
  // la fecha de hoy.
  const [milestoneSheet, setMilestoneSheet] = useState(0);
  const pending = vm.tasks.filter((t) => !t.done);
  const finished = vm.tasks.filter((t) => t.done);

  return (
    <>
      <ScrollView testID={TasksTab.key} style={styles.flex} contentContainerStyle={styles.list} refreshControl={refreshControl}>
        <View style={styles.titleRow}>
          <Text style={[AppTypography.blockLabel, styles.flex]}>
            {/* El conteo ya va en la cabecera del espacio de trabajo. */}
            Hitos
          </Text>
          {vm.isLeader ? (
            <Pressable
              testID={TasksTab.addMilestoneKey}
              accessibilityRole="button"
              hitSlop={AppTokens.gapM}
              onPress={() => {
                setMilestoneSheet((k) => k + 1);
                setAddingMilestone(true);
              }}
            >
              <Text style={styles.link}>+ Añadir hito</Text>
            </Pressable>
          ) : null}
        </View>
        {vm.milestones.length === 0 ? (
          <Text style={[AppTypography.bodySmall, styles.emptyLine]}>
            {vm.isLeader ? "Añade el primer hito para poder medir el avance." : "El líder todavía no ha añadido hitos."}
          </Text>
        ) : (
          vm.milestones.map((m, i) => (
            <MilestoneRow
              key={m.id ?? `${i}`}
              milestone={m}
              enabled={vm.isLeader}
              onToggle={(done) => quietly(vm.setMilestoneDone(m.id ?? "", done))}
            />
          ))
        )}
        {/* Las terminadas van aparte: bajo «Tareas pendientes» no tenian sentido
            (segunda prueba con dos cuentas, 2026-11-29). */}
        <Text style={[AppTypography.blockLabel, styles.tasksTitle]}>Tareas pendientes</Text>
        {vm.tasks.length === 0 ? (
          <Text style={[AppTypography.bodySmall, styles.emptyLine]}>
            Todavía no hay tareas. Añade la primera para repartir el trabajo.
          </Text>
        ) : pending.length === 0 ? (
          <Text style={[AppTypography.bodySmall, styles.emptyLine]}>No quedan tareas pendientes.</Text>
        ) : (
          pending.map((t, i) => (
            <TaskRow key={t.id ?? `${i}`} task={t} onToggle={(done) => quietly(vm.setTaskDone(t.id ?? "", done))} />
          ))
        )}
        {finished.length > 0 ? (
          <>
            <Text testID={TasksTab.finishedKey} style={[AppTypography.blockLabel, styles.tasksTitle]}>
              Terminadas
            </Text>
            {finished.map((t, i) => (
              <TaskRow key={t.id ?? `${i}`} task={t} onToggle={(done) => quietly(vm.setTaskDone(t.id ?? "", done))} />
            ))}
          </>
        ) : null}
      </ScrollView>
      <FooterBar>
        <SecondaryButton testID={TasksTab.addTaskKey} label="Añadir tarea" onPress={() => setAddingTask(true)} />
      </FooterBar>
      <AddTaskSheet visible={addingTask} onDismiss={() => setAddingTask(false)} />
      <AddMilestoneSheet key={milestoneSheet} visible={addingMilestone} onDismiss={() => setAddingMilestone(false)} />
    </>
  );
}

TasksTab.key = "workspace.tasks";
TasksTab.addTaskKey = "workspace.tasks.addTask";
TasksTab.finishedKey = "workspace.tasks.finished";
TasksTab.addMilestoneKey ="workspace.tasks.addMilestone";
TasksTab.milestoneKey = (id: string) => `workspace.tasks.milestone.${id}`;
TasksTab.taskKey = (id: string) => `workspace.tasks.task.${id}`;

function MilestoneRow({
  milestone,
  enabled,
  onToggle,
}: {
  milestone: Milestone;
  enabled: boolean;
  onToggle: (done: boolean) => void;
}) {
  return (
    <View style={styles.row}>
      <Checkbox
        testID={TasksTab.milestoneKey(milestone.id ?? "")}
        checked={milestone.done}
        disabled={!enabled}
        onChange={onToggle}
      />
      <View style={styles.flex}>
        <Text style={[AppTypography.itemTitle, milestone.done ? styles.done : null]}>{milestone.title}</Text>
        <Text style={AppTypography.bodySmall}>{dateOf(milestone.dueDate)}</Text>
      </View>
    </View>
  );
}

function TaskRow({ task, onToggle }: { task: ProjectTask; onToggle: (done: boolean) => void }) {
  return (
    <View style={styles.row}>
      <Checkbox testID={TasksTab.taskKey(task.id ?? "")} checked={task.done} onChange={onToggle} />
      <Text style={[AppTypography.bodyLarge, styles.flex, task.done ? styles.done : null]}>{task.title}</Text>
      <MemberAvatar name={task.assigneeName} size="small" />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { paddingHorizontal: AppTokens.screenPadding, paddingVertical: AppTokens.gapL },
  titleRow: { flexDirection: "row", alignItems: "center" },
  link: { ...AppTypography.labelLarge, color: AppColors.accent },
  tasksTitle: { marginTop: AppTokens.gapXl },
  emptyLine: { paddingVertical: AppTokens.gapS },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: AppTokens.gapM,
    paddingVertical: AppTokens.gapM,
    borderBottomWidth: AppTokens.hairline,
    borderBottomColor: AppColors.divider,
  },
  done: { color: AppColors.muted },
});
