import { ESCALAS_TRABALHO, ESCALA_PADRAO } from "../constants/constants";

const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const LOCAL_DATETIME_PATTERN =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/;
const TIME_PATTERN = /^(\d{2}):(\d{2})$/;

const construirDateKey = (ano, mes, dia) =>
  `${ano.toString().padStart(4, "0")}-${mes
    .toString()
    .padStart(2, "0")}-${dia.toString().padStart(2, "0")}`;

const parseData = (valor) => {
  if (!valor) return null;

  if (valor instanceof Date) {
    const clone = new Date(valor.getTime());
    return Number.isNaN(clone.getTime()) ? null : clone;
  }

  if (typeof valor !== "string") return null;

  const dataLocal = valor.match(LOCAL_DATETIME_PATTERN);
  if (dataLocal) {
    const [, ano, mes, dia, hora, minuto, segundo = "00"] = dataLocal;
    return new Date(
      Number(ano),
      Number(mes) - 1,
      Number(dia),
      Number(hora),
      Number(minuto),
      Number(segundo),
      0
    );
  }

  const dataChave = valor.match(DATE_KEY_PATTERN);
  if (dataChave) {
    const [, ano, mes, dia] = dataChave;
    return new Date(Number(ano), Number(mes) - 1, Number(dia), 0, 0, 0, 0);
  }

  const dataPadrao = new Date(valor);
  return Number.isNaN(dataPadrao.getTime()) ? null : dataPadrao;
};

const obterPontuacaoRegistro = (registro) => {
  const campos = [
    registro.entrada,
    registro.saida,
    registro.inicioIntervalo,
    registro.fimIntervalo,
  ];

  const preenchidos = campos.filter(Boolean).length;
  const minutos = DateUtils.calcularHorasTrabalhadas(
    registro.entrada,
    registro.saida,
    registro.inicioIntervalo,
    registro.fimIntervalo
  );

  return preenchidos * 10 + minutos;
};

export const DateUtils = {
  gerarIdRegistro: () =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,

  normalizarDataChave: (data) => {
    const dataObj = parseData(data);
    if (!dataObj) return "";

    return construirDateKey(
      dataObj.getFullYear(),
      dataObj.getMonth() + 1,
      dataObj.getDate()
    );
  },

  criarDataHoraLocal: (dataChave, horario) => {
    const dataNormalizada = DateUtils.normalizarDataChave(dataChave);
    const horarioNormalizado = DateUtils.extrairHorario(horario);

    if (!dataNormalizada || !horarioNormalizado) return "";
    return `${dataNormalizada}T${horarioNormalizado}:00`;
  },

  extrairHorario: (valor) => {
    if (!valor) return "";

    if (typeof valor === "string") {
      const horarioDireto = valor.match(TIME_PATTERN);
      if (horarioDireto) {
        const [, hora, minuto] = horarioDireto;
        const horaNumero = Number(hora);
        const minutoNumero = Number(minuto);

        if (
          horaNumero >= 0 &&
          horaNumero <= 23 &&
          minutoNumero >= 0 &&
          minutoNumero <= 59
        ) {
          return `${hora}:${minuto}`;
        }
      }

      const dataLocal = valor.match(LOCAL_DATETIME_PATTERN);
      if (dataLocal) {
        return `${dataLocal[4]}:${dataLocal[5]}`;
      }
    }

    const dataObj = parseData(valor);
    if (!dataObj) return "";

    return `${dataObj.getHours().toString().padStart(2, "0")}:${dataObj
      .getMinutes()
      .toString()
      .padStart(2, "0")}`;
  },

  normalizarRegistro: (registro, indice = 0) => {
    const data = DateUtils.normalizarDataChave(registro?.data);
    if (!data) return null;

    return {
      id: registro?.id || `${DateUtils.gerarIdRegistro()}_${indice}`,
      data,
      entrada: registro?.entrada
        ? DateUtils.criarDataHoraLocal(data, registro.entrada)
        : "",
      saida: registro?.saida
        ? DateUtils.criarDataHoraLocal(data, registro.saida)
        : "",
      inicioIntervalo: registro?.inicioIntervalo
        ? DateUtils.criarDataHoraLocal(data, registro.inicioIntervalo)
        : "",
      fimIntervalo: registro?.fimIntervalo
        ? DateUtils.criarDataHoraLocal(data, registro.fimIntervalo)
        : "",
    };
  },

  normalizarRegistros: (registros) => {
    if (!Array.isArray(registros)) return [];

    const registrosPorData = new Map();

    registros.forEach((registro, indice) => {
      const registroNormalizado = DateUtils.normalizarRegistro(registro, indice);
      if (!registroNormalizado) return;

      const existente = registrosPorData.get(registroNormalizado.data);

      if (
        !existente ||
        obterPontuacaoRegistro(registroNormalizado) >=
          obterPontuacaoRegistro(existente)
      ) {
        registrosPorData.set(registroNormalizado.data, registroNormalizado);
      }
    });

    return Array.from(registrosPorData.values()).sort((a, b) =>
      a.data.localeCompare(b.data)
    );
  },

  isMesmoPeriodo: (data, mes, ano) => {
    const dataObj = parseData(data);
    if (!dataObj) return false;

    return dataObj.getMonth() === mes && dataObj.getFullYear() === ano;
  },

  formatarData: (data) => {
    const dataObj = parseData(data);
    return dataObj ? dataObj.toLocaleDateString("pt-BR") : "";
  },

  formatarHora: (hora) => DateUtils.extrairHorario(hora),

  formatarMinutos: (minutos) => {
    if (!Number.isFinite(minutos) || minutos === 0) return "0:00h";

    const horas = Math.floor(Math.abs(minutos) / 60);
    const minutosRestantes = Math.abs(minutos) % 60;
    const sinal = minutos < 0 ? "-" : "+";

    return `${sinal}${horas}:${minutosRestantes
      .toString()
      .padStart(2, "0")}h`;
  },

  calcularHorasTrabalhadas: (
    entrada,
    saida,
    inicioIntervalo = null,
    fimIntervalo = null
  ) => {
    if (!entrada || !saida) return 0;

    const entradaDate = parseData(entrada);
    const saidaDate = parseData(saida);

    if (!entradaDate || !saidaDate) return 0;

    let diferencaMs = saidaDate.getTime() - entradaDate.getTime();

    if (diferencaMs < 0) {
      diferencaMs += 24 * 60 * 60 * 1000;
    }

    let minutosTrabalhados = Math.floor(diferencaMs / (1000 * 60));

    if (inicioIntervalo && fimIntervalo) {
      minutosTrabalhados -= DateUtils.calcularIntervalo(
        inicioIntervalo,
        fimIntervalo,
        entrada
      );
    }

    return Math.max(0, minutosTrabalhados);
  },

  calcularIntervalo: (inicioIntervalo, fimIntervalo, dataReferencia) => {
    if (!inicioIntervalo || !fimIntervalo) return 0;

    const dataBase =
      DateUtils.normalizarDataChave(dataReferencia) ||
      DateUtils.normalizarDataChave(new Date());

    const inicioValor =
      typeof inicioIntervalo === "string" && TIME_PATTERN.test(inicioIntervalo)
        ? DateUtils.criarDataHoraLocal(dataBase, inicioIntervalo)
        : inicioIntervalo;
    const fimValor =
      typeof fimIntervalo === "string" && TIME_PATTERN.test(fimIntervalo)
        ? DateUtils.criarDataHoraLocal(dataBase, fimIntervalo)
        : fimIntervalo;

    const inicioDate = parseData(inicioValor);
    const fimDate = parseData(fimValor);

    if (!inicioDate || !fimDate) return 0;

    let diferencaMs = fimDate.getTime() - inicioDate.getTime();
    if (diferencaMs < 0) {
      diferencaMs += 24 * 60 * 60 * 1000;
    }

    const minutosIntervalo = Math.floor(diferencaMs / (1000 * 60));
    if (minutosIntervalo > 4 * 60) return 0;

    return Math.max(0, minutosIntervalo);
  },

  obterEscalaInfo: (escalaId, escalaPersonalizada = null) => {
    const escalaSelecionada = escalaId || ESCALA_PADRAO;

    if (escalaSelecionada === "escala_personalizada" && escalaPersonalizada) {
      return escalaPersonalizada;
    }

    return (
      ESCALAS_TRABALHO.find((escala) => escala.id === escalaSelecionada) ||
      ESCALAS_TRABALHO.find((escala) => escala.id === ESCALA_PADRAO) ||
      ESCALAS_TRABALHO[0]
    );
  },

  ehDiaUtilDaEscala: (
    data,
    escalaId = ESCALA_PADRAO,
    escalaPersonalizada = null
  ) => {
    const dataObj = parseData(data);
    if (!dataObj) return false;

    const escalaInfo = DateUtils.obterEscalaInfo(escalaId, escalaPersonalizada);
    return escalaInfo.diasUteis.includes(dataObj.getDay());
  },

  obterDiasUteis: (
    mes,
    ano,
    escalaId = ESCALA_PADRAO,
    escalaPersonalizada = null
  ) => {
    const escalaInfo = DateUtils.obterEscalaInfo(
      escalaId,
      escalaPersonalizada
    );
    const diasNoMes = new Date(ano, mes + 1, 0).getDate();
    let diasUteis = 0;

    for (let dia = 1; dia <= diasNoMes; dia++) {
      const data = new Date(ano, mes, dia);
      if (escalaInfo.diasUteis.includes(data.getDay())) {
        diasUteis += 1;
      }
    }

    return diasUteis;
  },

  calcularHorasEsperadas: (
    mes,
    ano,
    escalaId = ESCALA_PADRAO,
    escalaPersonalizada = null
  ) => {
    const diasUteis = DateUtils.obterDiasUteis(
      mes,
      ano,
      escalaId,
      escalaPersonalizada
    );
    const escalaInfo = DateUtils.obterEscalaInfo(
      escalaId,
      escalaPersonalizada
    );

    return diasUteis * escalaInfo.horasPorDia;
  },

  encontrarProximaDataDisponivel: (
    registros,
    mes,
    ano,
    escalaId = ESCALA_PADRAO,
    escalaPersonalizada = null
  ) => {
    const datasOcupadas = new Set(
      (Array.isArray(registros) ? registros : [])
        .map((registro) => DateUtils.normalizarDataChave(registro.data))
        .filter((data) => DateUtils.isMesmoPeriodo(data, mes, ano))
    );

    const hoje = new Date();
    const diaInicial =
      hoje.getMonth() === mes && hoje.getFullYear() === ano ? hoje.getDate() : 1;
    const diasNoMes = new Date(ano, mes + 1, 0).getDate();

    for (let dia = diaInicial; dia <= diasNoMes; dia++) {
      const dataChave = construirDateKey(ano, mes + 1, dia);

      if (
        DateUtils.ehDiaUtilDaEscala(dataChave, escalaId, escalaPersonalizada) &&
        !datasOcupadas.has(dataChave)
      ) {
        return dataChave;
      }
    }

    for (let dia = 1; dia < diaInicial; dia++) {
      const dataChave = construirDateKey(ano, mes + 1, dia);

      if (
        DateUtils.ehDiaUtilDaEscala(dataChave, escalaId, escalaPersonalizada) &&
        !datasOcupadas.has(dataChave)
      ) {
        return dataChave;
      }
    }

    return null;
  },

  validarHorarios: (
    entrada,
    saida,
    inicioIntervalo = null,
    fimIntervalo = null
  ) => {
    if (!entrada || !saida) {
      if (inicioIntervalo || fimIntervalo) {
        return {
          valido: false,
          mensagem: "Preencha entrada e saída antes de informar o intervalo.",
        };
      }

      return { valido: true, mensagem: "" };
    }

    const entradaDate = parseData(entrada);
    const saidaDate = parseData(saida);

    if (!entradaDate || !saidaDate) {
      return {
        valido: false,
        mensagem: "Horários com formato inválido detectados.",
      };
    }

    let diferencaMs = saidaDate.getTime() - entradaDate.getTime();
    if (diferencaMs < 0) {
      diferencaMs += 24 * 60 * 60 * 1000;
    }

    const minutos = Math.floor(diferencaMs / (1000 * 60));

    if (minutos < 30) {
      return {
        valido: false,
        mensagem: "Jornada muito curta. O mínimo aceito é 30 minutos.",
      };
    }

    if (minutos > 16 * 60) {
      return {
        valido: false,
        mensagem: "Jornada superior a 16h. Revise os horários informados.",
      };
    }

    if ((inicioIntervalo && !fimIntervalo) || (!inicioIntervalo && fimIntervalo)) {
      return {
        valido: false,
        mensagem: "Preencha início e fim do intervalo.",
      };
    }

    if (inicioIntervalo && fimIntervalo) {
      const intervaloMinutos = DateUtils.calcularIntervalo(
        inicioIntervalo,
        fimIntervalo,
        entrada
      );

      if (intervaloMinutos <= 0) {
        return {
          valido: false,
          mensagem: "Intervalo inválido. Revise início e fim.",
        };
      }

      if (intervaloMinutos > minutos) {
        return {
          valido: false,
          mensagem: "O intervalo não pode ser maior que a jornada.",
        };
      }
    }

    return { valido: true, mensagem: "" };
  },

  ehTurnoNoturno: (entrada, saida) => {
    if (!entrada || !saida) return false;

    const entradaDate = parseData(entrada);
    const saidaDate = parseData(saida);

    if (!entradaDate || !saidaDate) return false;
    return saidaDate.getTime() < entradaDate.getTime();
  },

  gerarDadosGraficos: (
    registros,
    mes,
    ano,
    escalaId = ESCALA_PADRAO,
    escalaPersonalizada = null
  ) => {
    const escalaInfo = DateUtils.obterEscalaInfo(escalaId, escalaPersonalizada);
    const metaDiaria = escalaInfo.horasPorDia;
    const diasNoMes = new Date(ano, mes + 1, 0).getDate();
    const registrosPorData = new Map(
      (Array.isArray(registros) ? registros : []).map((registro) => [
        DateUtils.normalizarDataChave(registro.data),
        registro,
      ])
    );

    const dadosProcessados = [];

    for (let dia = 1; dia <= diasNoMes; dia++) {
      const dataISO = construirDateKey(ano, mes + 1, dia);
      const registro = registrosPorData.get(dataISO);

      const horasTrabalhadasMinutos = registro
        ? DateUtils.calcularHorasTrabalhadas(
            registro.entrada,
            registro.saida,
            registro.inicioIntervalo,
            registro.fimIntervalo
          )
        : 0;

      const diferencaMinutos =
        horasTrabalhadasMinutos > 0 ? horasTrabalhadasMinutos - metaDiaria : 0;

      dadosProcessados.push({
        dia,
        data: `${dia.toString().padStart(2, "0")}/${(mes + 1)
          .toString()
          .padStart(2, "0")}`,
        dataCompleta: dataISO,
        horasTrabalhadas: Number((horasTrabalhadasMinutos / 60).toFixed(2)),
        horasExtras:
          diferencaMinutos > 0
            ? Number((diferencaMinutos / 60).toFixed(2))
            : 0,
        horasDebito:
          diferencaMinutos < 0
            ? Number((Math.abs(diferencaMinutos) / 60).toFixed(2))
            : 0,
        meta: Number((metaDiaria / 60).toFixed(2)),
        temRegistro: Boolean(registro),
        ehTurnoNoturno: registro
          ? DateUtils.ehTurnoNoturno(registro.entrada, registro.saida)
          : false,
        produtividade:
          metaDiaria > 0
            ? Number(((horasTrabalhadasMinutos / metaDiaria) * 100).toFixed(1))
            : 0,
        status:
          horasTrabalhadasMinutos === 0
            ? "sem-registro"
            : diferencaMinutos > 0
            ? "extras"
            : diferencaMinutos < 0
            ? "debito"
            : "meta",
      });
    }

    return dadosProcessados;
  },

  converterHorarioParaMinutos: (horario) => {
    const horarioNormalizado = DateUtils.extrairHorario(horario);
    if (!horarioNormalizado) return 0;

    const [horas, minutos] = horarioNormalizado.split(":").map(Number);
    return horas * 60 + minutos;
  },

  obterExtremosDiasUteis: (
    mes,
    ano,
    escalaId = ESCALA_PADRAO,
    escalaPersonalizada = null
  ) => {
    const escalaInfo = DateUtils.obterEscalaInfo(escalaId, escalaPersonalizada);
    const diasNoMes = new Date(ano, mes + 1, 0).getDate();

    let primeiroDiaUtil = null;
    let ultimoDiaUtil = null;

    for (let dia = 1; dia <= diasNoMes; dia++) {
      const data = new Date(ano, mes, dia);

      if (escalaInfo.diasUteis.includes(data.getDay())) {
        if (!primeiroDiaUtil) {
          primeiroDiaUtil = dia;
        }
        ultimoDiaUtil = dia;
      }
    }

    return {
      primeiro: primeiroDiaUtil,
      ultimo: ultimoDiaUtil,
      total: DateUtils.obterDiasUteis(mes, ano, escalaId, escalaPersonalizada),
    };
  },

  calcularEstatisticas: (
    registros,
    escalaId = ESCALA_PADRAO,
    escalaPersonalizada = null
  ) => {
    const estatisticasVazias = {
      mediaDiaria: 0,
      maiorJornada: 0,
      menorJornada: 0,
      diasAcimaMeta: 0,
      diasAbaixoMeta: 0,
      consistencia: 0,
      turnosNoturnos: 0,
    };

    if (!Array.isArray(registros) || registros.length === 0) {
      return estatisticasVazias;
    }

    const escalaInfo = DateUtils.obterEscalaInfo(escalaId, escalaPersonalizada);
    const jornadas = registros
      .map((registro) => ({
        horas: DateUtils.calcularHorasTrabalhadas(
          registro.entrada,
          registro.saida,
          registro.inicioIntervalo,
          registro.fimIntervalo
        ),
        noturno: DateUtils.ehTurnoNoturno(registro.entrada, registro.saida),
      }))
      .filter((jornada) => jornada.horas > 0);

    if (jornadas.length === 0) {
      return estatisticasVazias;
    }

    const horasArray = jornadas.map((jornada) => jornada.horas);
    const totalMinutos = horasArray.reduce((total, horas) => total + horas, 0);
    const mediaDiaria = totalMinutos / jornadas.length;
    const maiorJornada = Math.max(...horasArray);
    const menorJornada = Math.min(...horasArray);
    const diasAcimaMeta = horasArray.filter(
      (horas) => horas > escalaInfo.horasPorDia
    ).length;
    const diasAbaixoMeta = horasArray.filter(
      (horas) => horas < escalaInfo.horasPorDia
    ).length;
    const turnosNoturnos = jornadas.filter((jornada) => jornada.noturno).length;

    let consistencia = 100;

    if (jornadas.length > 1) {
      const variancia =
        horasArray.reduce(
          (acumulado, horas) => acumulado + Math.pow(horas - mediaDiaria, 2),
          0
        ) / jornadas.length;
      const desvioPadrao = Math.sqrt(variancia);
      const coeficienteVariacao =
        mediaDiaria > 0 ? desvioPadrao / mediaDiaria : 1;

      consistencia = Math.max(
        0,
        Math.min(100, 100 - coeficienteVariacao * 100)
      );
    }

    return {
      mediaDiaria: Math.round(mediaDiaria),
      maiorJornada: Math.round(maiorJornada),
      menorJornada: Math.round(menorJornada),
      diasAcimaMeta,
      diasAbaixoMeta,
      consistencia: Math.round(consistencia),
      turnosNoturnos,
    };
  },

  gerarInsights: (resumo, estatisticas) => {
    const insights = [];

    if (resumo.percentualCumprido >= 100) {
      insights.push(
        `Excelente resultado: ${resumo.percentualCumprido}% da meta mensal atingida.`
      );
    } else if (resumo.percentualCumprido >= 80) {
      insights.push(
        `Bom ritmo de jornada: ${resumo.percentualCumprido}% da meta mensal concluída.`
      );
    } else {
      insights.push(
        `Atenção ao período: apenas ${resumo.percentualCumprido}% da meta foi alcançada.`
      );
    }

    if (resumo.saldoFinal > 60) {
      insights.push(
        `Saldo positivo acumulado de ${DateUtils.formatarMinutos(
          resumo.saldoFinal
        )}.`
      );
    } else if (resumo.saldoFinal < -60) {
      insights.push(
        `Saldo em débito de ${DateUtils.formatarMinutos(
          Math.abs(resumo.saldoFinal)
        )}.`
      );
    }

    if (estatisticas.turnosNoturnos > 0) {
      insights.push(
        `${estatisticas.turnosNoturnos} turno(s) noturno(s) registrado(s) no período.`
      );
    }

    if (estatisticas.consistencia >= 80) {
      insights.push(
        `Sua rotina está consistente, com índice de ${estatisticas.consistencia}%.`
      );
    } else if (estatisticas.consistencia < 50) {
      insights.push(
        "As jornadas variaram bastante. Vale revisar a distribuição de horas."
      );
    }

    const mediaHoras = estatisticas.mediaDiaria / 60;
    if (mediaHoras > (resumo.escalaInfo?.horasPorDia || 420) / 60 + 1) {
      insights.push(`Média diária elevada: ${mediaHoras.toFixed(1)}h por dia.`);
    }

    return insights;
  },
};
