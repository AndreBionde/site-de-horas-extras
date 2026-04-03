import { DateUtils } from "./dateUtils";

describe("DateUtils", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("calcula jornada noturna com intervalo corretamente", () => {
    const minutos = DateUtils.calcularHorasTrabalhadas(
      "2030-01-10T22:00:00",
      "2030-01-10T06:00:00",
      "2030-01-10T01:00:00",
      "2030-01-10T02:00:00"
    );

    expect(minutos).toBe(7 * 60);
  });

  it("rejeita intervalo incompleto na validacao", () => {
    const resultado = DateUtils.validarHorarios(
      "2030-01-10T08:00:00",
      "2030-01-10T17:00:00",
      "2030-01-10T12:00:00",
      ""
    );

    expect(resultado.valido).toBe(false);
    expect(resultado.mensagem).toMatch(/intervalo/i);
  });

  it("encontra a proxima data util livre no periodo", () => {
    const proximaData = DateUtils.encontrarProximaDataDisponivel(
      [{ id: "1", data: "2030-01-01" }],
      0,
      2030,
      "escala_5x2_8h"
    );

    expect(proximaData).toBe("2030-01-02");
    expect(DateUtils.ehDiaUtilDaEscala(proximaData, "escala_5x2_8h")).toBe(true);
  });

  it("normaliza registros duplicados mantendo o mais completo", () => {
    const registros = DateUtils.normalizarRegistros([
      {
        id: "1",
        data: "2030-01-05",
        entrada: "08:00",
        saida: "",
      },
      {
        id: "2",
        data: "2030-01-05",
        entrada: "08:00",
        saida: "17:00",
      },
    ]);

    expect(registros).toHaveLength(1);
    expect(DateUtils.extrairHorario(registros[0].saida)).toBe("17:00");
  });
});
