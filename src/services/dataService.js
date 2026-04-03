import { STORAGE_KEYS } from "../constants/constants";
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

const criarMensagemImportacao = ({
  registrosImportados,
  registrosConsolidados,
}) => {
  const duplicadosConsolidados =
    registrosImportados.length - registrosConsolidados.length;
  const partes = [
    `Foram encontrados ${registrosImportados.length} registro(s) válido(s).`,
  ];

  if (duplicadosConsolidados > 0) {
    partes.push(
      `${duplicadosConsolidados} data(s) duplicada(s) foram consolidadas automaticamente.`
    );
  }

  partes.push("Deseja substituir os dados atuais pelos dados importados?");

  return partes.join("\n\n");
};

export const DataService = {
  adicionarRegistro: (
    registros,
    setRegistros,
    resumo,
    mesAtual,
    anoAtual,
    escalaAtual
  ) => {
    if (resumo.diasRegistrados >= resumo.diasUteis) {
      alert(
        `Todos os ${resumo.diasUteis} dias úteis disponíveis para este período já possuem registro.`
      );
      return;
    }

    const proximaData = DateUtils.encontrarProximaDataDisponivel(
      registros,
      mesAtual,
      anoAtual,
      escalaAtual
    );

    if (!proximaData) {
      alert(
        "Não há mais dias úteis livres neste período. Revise registros existentes antes de adicionar outro dia."
      );
      return;
    }

    const novoRegistro = {
      id: DateUtils.gerarIdRegistro(),
      data: proximaData,
      entrada: "",
      saida: "",
      inicioIntervalo: "",
      fimIntervalo: "",
    };

    setRegistros((registrosAtuais) =>
      DateUtils.normalizarRegistros([...registrosAtuais, novoRegistro])
    );
  },

  removerRegistro: (setRegistros, id) => {
    const confirmacao = window.confirm(
      "Tem certeza que deseja excluir este registro?\n\nEsta ação não pode ser desfeita."
    );

    if (!confirmacao) return;

    setRegistros((registrosAtuais) =>
      registrosAtuais.filter((registro) => registro.id !== id)
    );
  },

  atualizarRegistro: (
    registros,
    setRegistros,
    id,
    campo,
    valor,
    contexto = {}
  ) => {
    const registroAtual = registros.find((registro) => registro.id === id);
    if (!registroAtual) return false;

    let valorFinal = valor;

    if (campo === "data") {
      valorFinal = DateUtils.normalizarDataChave(valor);

      if (!valorFinal) {
        alert("A data informada é inválida.");
        return false;
      }

      if (
        Number.isInteger(contexto.mesAtual) &&
        Number.isInteger(contexto.anoAtual) &&
        !DateUtils.isMesmoPeriodo(valorFinal, contexto.mesAtual, contexto.anoAtual)
      ) {
        alert("A data precisa permanecer dentro do mês selecionado.");
        return false;
      }

      const jaExisteNoDia = registros.some(
        (registro) => registro.id !== id && registro.data === valorFinal
      );

      if (jaExisteNoDia) {
        alert("Já existe um registro para esta data. Cada dia pode ter apenas um lançamento.");
        return false;
      }
    }

    setRegistros((registrosAtuais) =>
      registrosAtuais.map((registro) =>
        registro.id === id
          ? campo === "data"
            ? {
                ...registro,
                data: valorFinal,
                entrada: registro.entrada
                  ? DateUtils.criarDataHoraLocal(
                      valorFinal,
                      DateUtils.extrairHorario(registro.entrada)
                    )
                  : "",
                saida: registro.saida
                  ? DateUtils.criarDataHoraLocal(
                      valorFinal,
                      DateUtils.extrairHorario(registro.saida)
                    )
                  : "",
                inicioIntervalo: registro.inicioIntervalo
                  ? DateUtils.criarDataHoraLocal(
                      valorFinal,
                      DateUtils.extrairHorario(registro.inicioIntervalo)
                    )
                  : "",
                fimIntervalo: registro.fimIntervalo
                  ? DateUtils.criarDataHoraLocal(
                      valorFinal,
                      DateUtils.extrairHorario(registro.fimIntervalo)
                    )
                  : "",
              }
            : { ...registro, [campo]: valorFinal }
          : registro
      )
    );

    return true;
  },

  handleTimeChange: (registros, setRegistros, id, campo, valor) => {
    if (!valor) {
      DataService.atualizarRegistro(registros, setRegistros, id, campo, "");
      return;
    }

    const registro = registros.find((item) => item.id === id);
    if (!registro) return;

    const valorNormalizado = DateUtils.criarDataHoraLocal(registro.data, valor);
    DataService.atualizarRegistro(
      registros,
      setRegistros,
      id,
      campo,
      valorNormalizado
    );
  },

  gerarPDF: async (registrosMes, resumo, mesAtual, anoAtual, escalaAtual) => {
    try {
      const sucesso = await PDFUtils.gerarRelatorioPDF(
        registrosMes,
        resumo,
        mesAtual,
        anoAtual,
        escalaAtual
      );

      alert(
        sucesso
          ? "Relatório PDF gerado com sucesso."
          : "Não foi possível gerar o relatório PDF."
      );
    } catch (error) {
      console.error("Erro ao gerar PDF:", error);
      alert("Ocorreu um erro inesperado ao gerar o PDF.");
    }
  },

  exportarDados: (registros, resumo, escalaAtual) => {
    try {
      const escalaInfo = DateUtils.obterEscalaInfo(escalaAtual);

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
        [""],
        [
          "--- CONFIGURACAO DA ESCALA ---",
          escalaInfo.nome,
          escalaInfo.descricao,
          `${(escalaInfo.horasPorDia / 60).toFixed(1)}h/dia`,
          escalaInfo.temIntervalo
            ? `${escalaInfo.intervaloMinutos}min intervalo`
            : "Sem intervalo",
          `${escalaInfo.horasSemana}h/semana`,
          "",
          "",
          "",
          "",
        ],
      ];

      const csvContent = `\uFEFF${CSVUtils.construirCSV(linhas)}`;
      const blob = new Blob([csvContent], {
        type: "text/csv;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const nomeArquivo = `horas-extras-${slugify(
        escalaInfo.nome
      )}-${DateUtils.normalizarDataChave(new Date())}.csv`;

      link.href = url;
      link.download = nomeArquivo;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      alert("Dados exportados com sucesso em CSV.");
    } catch (error) {
      console.error("Erro ao exportar CSV:", error);
      alert("Não foi possível exportar os dados. Tente novamente.");
    }
  },

  importarDados: (setRegistros, event) => {
    const file = event.target.files?.[0];
    const input = event.target;
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      alert("Selecione um arquivo CSV válido.");
      input.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const linhas = CSVUtils.parseConteudo(e.target?.result || "");

        if (linhas.length < 2) {
          alert("O arquivo CSV está vazio ou não possui dados válidos.");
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

          const entrada = campos[indiceEntrada]
            ? DateUtils.criarDataHoraLocal(data, campos[indiceEntrada])
            : "";
          const saida = campos[indiceSaida]
            ? DateUtils.criarDataHoraLocal(data, campos[indiceSaida])
            : "";
          const inicioIntervalo =
            indiceInicioIntervalo >= 0 && campos[indiceInicioIntervalo]
              ? DateUtils.criarDataHoraLocal(data, campos[indiceInicioIntervalo])
              : "";
          const fimIntervalo =
            indiceFimIntervalo >= 0 && campos[indiceFimIntervalo]
              ? DateUtils.criarDataHoraLocal(data, campos[indiceFimIntervalo])
              : "";

          registrosImportados.push({
            id: `${DateUtils.gerarIdRegistro()}_${indiceLinha}`,
            data,
            entrada,
            saida,
            inicioIntervalo,
            fimIntervalo,
          });
        });

        const registrosConsolidados =
          DateUtils.normalizarRegistros(registrosImportados);

        if (registrosConsolidados.length === 0) {
          alert("Nenhum registro válido foi encontrado no arquivo.");
          return;
        }

        const confirmacao = window.confirm(
          criarMensagemImportacao({
            registrosImportados,
            registrosConsolidados,
          })
        );

        if (confirmacao) {
          setRegistros(registrosConsolidados);
          alert(
            `${registrosConsolidados.length} registro(s) importado(s) com sucesso.`
          );
        }
      } catch (error) {
        console.error("Erro ao processar CSV:", error);
        alert("Não foi possível processar o arquivo CSV informado.");
      } finally {
        input.value = "";
      }
    };

    reader.readAsText(file);
  },

  limparDados: (setRegistros) => {
    const primeiraConfirmacao = window.confirm(
      "Tem certeza que deseja limpar todos os registros e configurações salvas?"
    );

    if (!primeiraConfirmacao) return;

    const segundaConfirmacao = window.confirm(
      "Confirmação final: todos os registros serão removidos permanentemente."
    );

    if (!segundaConfirmacao) return;

    setRegistros([]);

    try {
      Object.values(STORAGE_KEYS).forEach((chave) =>
        localStorage.removeItem(chave)
      );
    } catch (error) {
      console.warn("Não foi possível limpar completamente o armazenamento:", error);
    }

    alert("Todos os dados da aplicação foram removidos.");
  },
};
