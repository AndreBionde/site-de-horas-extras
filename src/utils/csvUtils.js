export const CSVUtils = {
  escaparCampo: (valor) => {
    const texto = valor === null || valor === undefined ? "" : String(valor);
    return `"${texto.replace(/"/g, '""')}"`;
  },

  construirCSV: (linhas) =>
    linhas
      .map((linha) => linha.map((campo) => CSVUtils.escaparCampo(campo)).join(","))
      .join("\n"),

  parseLinha: (linha) => {
    const campos = [];
    let atual = "";
    let entreAspas = false;

    for (let indice = 0; indice < linha.length; indice += 1) {
      const caractere = linha[indice];
      const proximo = linha[indice + 1];

      if (caractere === '"') {
        if (entreAspas && proximo === '"') {
          atual += '"';
          indice += 1;
        } else {
          entreAspas = !entreAspas;
        }
      } else if (caractere === "," && !entreAspas) {
        campos.push(atual.trim());
        atual = "";
      } else {
        atual += caractere;
      }
    }

    campos.push(atual.trim());
    return campos;
  },

  parseConteudo: (conteudo) =>
    conteudo
      .replace(/^\uFEFF/, "")
      .split(/\r?\n/)
      .map((linha) => linha.trimEnd())
      .filter((linha) => linha.length > 0)
      .map((linha) => CSVUtils.parseLinha(linha)),
};
