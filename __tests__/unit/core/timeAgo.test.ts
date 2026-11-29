import { timeAgo, timeAgoLabel } from "@/src/core/format/timeAgo";

describe("timeAgo", () => {
  const now = new Date(2026, 10, 29, 12, 0);
  const ago = (ms: number) => timeAgo(new Date(now.getTime() - ms), now);
  const min = 60_000;
  const hour = 60 * min;
  const day = 24 * hour;

  it("dice cuánto hace como en Figma", () => {
    expect(ago(10_000)).toBe("ahora");
    expect(ago(min)).toBe("hace 1 minuto");
    expect(ago(5 * min)).toBe("hace 5 minutos");
    expect(ago(hour)).toBe("hace 1 hora");
    expect(ago(2 * hour)).toBe("hace 2 horas");
    expect(ago(day)).toBe("ayer");
    expect(ago(3 * day)).toBe("hace 3 días");
  });

  it("con mayúscula inicial cuando va solo", () => {
    expect(timeAgoLabel(new Date(now.getTime() - 2 * hour), now)).toBe("Hace 2 horas");
    expect(timeAgoLabel(new Date(now.getTime() - day), now)).toBe("Ayer");
  });

  it("pasada una semana, la fecha corta", () => {
    expect(timeAgo(new Date(2026, 8, 12, 9), now)).toBe("12 sep");
  });
});
