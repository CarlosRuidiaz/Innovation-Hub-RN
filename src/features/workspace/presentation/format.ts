import { timeAgoLabel } from "@/src/core/format/timeAgo";

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

// «05 ago 2026».
export const dateOf = (d: Date) => `${String(d.getDate()).padStart(2, "0")} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;

// «05 ago», sin el año.
export const shortDateOf = (d: Date) => `${String(d.getDate()).padStart(2, "0")} ${MONTHS[d.getMonth()]}`;

// «9:15 a.m.».
export function timeOf(d: Date): string {
  const hours = d.getHours();
  return `${hours % 12 === 0 ? 12 : hours % 12}:${String(d.getMinutes()).padStart(2, "0")} ${hours < 12 ? "a.m." : "p.m."}`;
}

// La hora de un mensaje; si no es de hoy, con su fecha.
export function whenOf(d: Date, now: Date = new Date()): string {
  return d.toDateString() === now.toDateString() ? timeOf(d) : `${dateOf(d)} · ${timeOf(d)}`;
}

// «Ahora», «Hace 5 minutos», «Hace 3 horas», «Ayer»: la misma forma que las
// notificaciones (`core/format/timeAgo`; antes decía «Hace 5 min»).
export const agoOf = (date: Date, now: Date = new Date()): string => timeAgoLabel(date, now);
