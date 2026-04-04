import { PDFUtils } from "../utils/PDFUtils";
import { CSVUtils } from "../utils/csvUtils";
import { DateUtils } from "../utils/dateUtils";

const normalizarTexto = (texto = "") =>
  texto
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const slugify = (texto = "") =>
  normalizarTexto(texto)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const normalizarDataImportada = (valor) => {
  if (!valor) return "";

  const texto = valor.toString().trim();

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(texto)) {
    const [dia, mes, ano] = texto.split("/");
    return `${ano}-${mes}-${dia}`;
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(texto)) {
    return texto;
  }

  return DateUtils.normalizarDataChave(texto);
};

export const DataService = {
  gerarPDF: async (
    registrosMes,
    resumo,
    mesAtual,
    anoAtual,
    escalaAtual,
    escalaPersonalizada = null
  ) => {
    try {
      const sucesso = await PDFUtils.gerarRelatorioPDF(
        registrosMes,
        resumo,
        mesAtual,
        anoAtual,
        escalaAtual,
        escalaPersonalizada
      );

      alert(
        sucesso
          ? "Relatorio PDF gerado com sucesso."
          : "Nao foi possivel gerar o relatorio PDF."
      );
    } catch (error) {
      console.error("Erro ao gerar PDF:", error);
      alert("Ocorreu um erro inesperado ao gerar o PDF.");
    }
  },

  exportarDados: (
    registros,
    resumo,
    escalaAtual,
    escalaPersonalizada = null
  ) => {
    try {
      const escalaInfo = DateUtils.obterEscalaInfo(
        escalaAtual,
        escalaPersonalizada
      );

      const cabecalho = [
        "Data",
        "Entrada",
        "Saida",
        "Inicio Intervalo",
        "Fim Intervalo",
        "Horas Trabalhadas",
        "Diferenca da Jornada",
        "Status",
        "Turno Noturno",
        "Escala",
      ];

      const linhasCSV = registros.map((registro) => {
        const horasTrabalhadas = DateUtils.calcularHorasTrabalhadas(
          registro.entrada,
          registro.saida,
          registro.inicioIntervalo,
          registro.fimIntervalo
        );
        const diferenca =
          horasTrabalhadas > 0 ? horasTrabalhadas - escalaInfo.horasPorDia : 0;
        const ehTurnoNoturno = DateUtils.ehTurnoNoturno(
          registro.entrada,
          registro.saida
        );

        let status = "Normal";
        if (horasTrabalhadas === 0) status = "Sem Registro";
        else if (diferenca > 0) status = "Hora Extra";
        else if (diferenca < 0) status = "Debito";

        return [
          DateUtils.formatarData(registro.data),
          DateUtils.formatarHora(registro.entrada),
          DateUtils.formatarHora(registro.saida),
          DateUtils.formatarHora(registro.inicioIntervalo),
          DateUtils.formatarHora(registro.fimIntervalo),
          horasTrabalhadas > 0
            ? DateUtils.formatarMinutos(horasTrabalhadas)
            : "0:00h",
          horasTrabalhadas > 0 ? DateUtils.formatarMinutos(diferenca) : "0:00h",
          status,
          ehTurnoNoturno ? "Sim" : "Nao",
          escalaInfo.nome,
        ];
      });

      const linhas = [
        cabecalho,
        ...linhasCSV,
        [""],
        [
          "--- RESUMO DO PERIODO ---",
          "",
          "",
          "",
          "",
          DateUtils.formatarMinutos(resumo.horasTrabalhadasTotal),
          DateUtils.formatarMinutos(resumo.saldoFinal),
          `${resumo.diasRegistrados}/${resumo.diasUteis} dias registrados`,
          "",
          escalaInfo.nome,
        ],
      ];

      const csvContent = `\uFEFF${CSVUtils.construirCSV(linhas)}`;
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `horas-extras-${slugify(
        escalaInfo.nome
      )}-${DateUtils.normalizarDataChave(new Date())}.csv`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      alert("Dados exportados com sucesso em CSV.");
    } catch (error) {
      console.error("Erro ao exportar CSV:", error);
      alert("Nao foi possivel exportar os dados.");
    }
  },

  importarDados: async (event) => {
    const file = event.target.files?.[0];
    const input = event.target;

    if (!file) return null;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      alert("Selecione um arquivo CSV valido.");
      input.value = "";
      return null;
    }

    return new Promise((resolve) => {
      const reader = new FileReader();

      reader.onload = (loadEvent) => {
        try {
          const linhas = CSVUtils.parseConteudo(loadEvent.target?.result || "");
          if (linhas.length < 2) {
            alert("O arquivo CSV esta vazio ou nao possui dados validos.");
            resolve(null);
            return;
          }

          const cabecalho = linhas[0].map((coluna) => normalizarTexto(coluna));
          const indiceData = cabecalho.findIndex((coluna) => coluna === "data");
          const indiceEntrada = cabecalho.findIndex(
            (coluna) => coluna === "entrada"
          );
          const indiceSaida = cabecalho.findIndex((coluna) => coluna === "saida");
          const indiceInicioIntervalo = cabecalho.findIndex((coluna) =>
            coluna.includes("inicio intervalo")
          );
          const indiceFimIntervalo = cabecalho.findIndex((coluna) =>
            coluna.includes("fim intervalo")
          );

          if (indiceData < 0 || indiceEntrada < 0 || indiceSaida < 0) {
            alert(
              "O CSV precisa conter pelo menos as colunas Data, Entrada e Saida."
            );
            resolve(null);
            return;
          }

          const registrosImportados = [];

          linhas.slice(1).forEach((campos, indiceLinha) => {
            const primeiraColuna = normalizarTexto(campos[0]);

            if (
              !primeiraColuna ||
              primeiraColuna.startsWith("---") ||
              primeiraColuna.includes("resumo") ||
              primeiraColuna.includes("configuracao")
            ) {
              return;
            }

            const data = normalizarDataImportada(campos[indiceData]);
            if (!data) return;

            registrosImportados.push({
              id: `${data}_${indiceLinha}`,
              data,
              entrada: campos[indiceEntrada]
                ? DateUtils.criarDataHoraLocal(data, campos[indiceEntrada])
                : "",
              saida: campos[indiceSaida]
                ? DateUtils.criarDataHoraLocal(data, campos[indiceSaida])
                : "",
              inicioIntervalo:
                indiceInicioIntervalo >= 0 && campos[indiceInicioIntervalo]
                  ? DateUtils.criarDataHoraLocal(
                      data,
                      campos[indiceInicioIntervalo]
                    )
                  : "",
              fimIntervalo:
                indiceFimIntervalo >= 0 && campos[indiceFimIntervalo]
                  ? DateUtils.criarDataHoraLocal(data, campos[indiceFimIntervalo])
                  : "",
            });
          });

          const registrosConsolidados =
            DateUtils.normalizarRegistros(registrosImportados);

          if (registrosConsolidados.length === 0) {
            alert("Nenhum registro valido foi encontrado no arquivo.");
            resolve(null);
            return;
          }

          const confirmar = window.confirm(
            `Foram encontrados ${registrosConsolidados.length} registro(s) valido(s).\n\nDeseja substituir os registros atuais pelo conteudo importado?`
          );

          resolve(confirmar ? registrosConsolidados : null);
        } catch (error) {
          console.error("Erro ao processar CSV:", error);
          alert("Nao foi possivel processar o arquivo CSV informado.");
          resolve(null);
        } finally {
          input.value = "";
        }
      };

      reader.readAsText(file);
    });
  },
};
