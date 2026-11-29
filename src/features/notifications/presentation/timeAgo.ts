const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// «hace 2 horas», «ayer», «hace 3 días», como en Figma. Pasada una semana, la
// fecha corta: «12 sep».
export function timeAgo(at: Date, now: Date = new Date()): string {
  const diff = now.getTime() - at.getTime();
  if (diff < MINUTE) return "ahora";
  if (diff < HOUR) {
    const m = Math.floor(diff / MINUTE);
    return `hace ${m} ${m === 1 ? "minuto" : "minutos"}`;
  }
  if (diff < DAY) {
    const h = Math.floor(diff / HOUR);
    return `hace ${h} ${h === 1 ? "hora" : "horas"}`;
  }
  const days = Math.floor(diff / DAY);
  if (days === 1) return "ayer";
  if (days < 7) return `hace ${days} días`;
  return `${at.getDate()} ${MONTHS[at.getMonth()]}`;
}
