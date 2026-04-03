import { CSVUtils } from "./csvUtils";

describe("CSVUtils", () => {
  it("faz roundtrip de campos com virgulas e aspas", () => {
    const linhas = [
      ["Data", "Descricao", "Observacao"],
      ["01/01/2030", 'Escala "A"', "valor, com virgula"],
    ];

    const csv = CSVUtils.construirCSV(linhas);
    const resultado = CSVUtils.parseConteudo(csv);

    expect(resultado).toEqual(linhas);
  });

  it("ignora BOM ao ler conteudo CSV", () => {
    const resultado = CSVUtils.parseConteudo(
      '\uFEFF"Data","Entrada"\n"01/01/2030","08:00"'
    );

    expect(resultado[0]).toEqual(["Data", "Entrada"]);
    expect(resultado[1]).toEqual(["01/01/2030", "08:00"]);
  });
});
