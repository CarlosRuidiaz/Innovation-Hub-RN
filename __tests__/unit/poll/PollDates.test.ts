import { closingMeta, endOfDay, longDateOf, resultsMeta } from "@/src/features/poll/presentation/components/PollChrome";

// Los textos de fecha de las encuestas KORA: «Cierra en 3 días · 47 respuestas»
// y «47 respuestas · cerró el 12 de septiembre».
describe("Fechas de las encuestas", () => {
  const now = new Date(2026, 8, 9, 10, 0);

  it("closingMeta cuenta los días que faltan, o dice que cerró", () => {
    expect(closingMeta(new Date(2026, 8, 12, 10, 0), 47, now)).toBe("Cierra en 3 días · 47 respuestas");
    expect(closingMeta(new Date(2026, 8, 9, 18, 0), 1, now)).toBe("Cierra hoy · 1 respuesta");
    expect(closingMeta(new Date(2026, 8, 1), 0, now)).toBe("Cerrada · 0 respuestas");
  });

  // Pruebas contra Roble (2026-11-29): una encuesta «hasta mañana» decía «Cierra hoy».
  it("lo que cierra el día siguiente «Cierra mañana», y el cierre es al final del día", () => {
    expect(closingMeta(endOfDay(new Date(2026, 8, 10)), 2, now)).toBe("Cierra mañana · 2 respuestas");
    expect(endOfDay(new Date(2026, 8, 10, 0, 0))).toEqual(new Date(2026, 8, 10, 23, 59, 59, 999));
  });

  it("resultsMeta usa «cierra» o «cerró» según la fecha", () => {
    expect(resultsMeta(new Date(2026, 8, 12), 47, now)).toBe("47 respuestas · cierra el 12 de septiembre");
    expect(resultsMeta(new Date(2026, 8, 1), 1, now)).toBe("1 respuesta · cerró el 1 de septiembre");
  });

  it("longDateOf escribe el mes en español", () => {
    expect(longDateOf(new Date(2026, 8, 12))).toBe("12 de septiembre de 2026");
  });
});
