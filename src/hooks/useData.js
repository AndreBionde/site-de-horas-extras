import { useEffect, useMemo, useState } from "react";
import { ESCALA_PADRAO } from "../constants/constants";
import { FirebaseDataService } from "../services/firebaseDataService";
import { DateUtils } from "../utils/dateUtils";

const FIRESTORE_RULES_SUGERIDAS = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}`;

const detectarTemaInicial = () => {
  if (typeof window === "undefined") return "light";

  return window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
};

const ehErroDePermissao = (error) =>
  error?.code === "permission-denied" ||
  /missing or insufficient permissions/i.test(error?.message || "");

const obterMensagemErroFirebase = (contexto, error) => {
  if (ehErroDePermissao(error)) {
    return `Nao foi possivel ${contexto} porque o Firestore ainda nao liberou acesso a esta conta.`;
  }

  if (error?.code === "unavailable") {
    return `Nao foi possivel ${contexto} por instabilidade de conexao.`;
  }

  if (error?.code === "failed-precondition") {
    return `Nao foi possivel ${contexto} porque a configuracao do banco ainda nao esta completa.`;
  }

  return `Nao foi possivel ${contexto}. Tente novamente em instantes.`;
};

const obterDetalheErroFirebase = (error) => {
  if (ehErroDePermissao(error)) {
    return "Publique regras no Firestore para permitir que cada usuario leia e grave apenas os proprios dados.";
  }

  if (error?.code === "unavailable") {
    return "Confira sua conexao e recarregue a pagina quando o servico voltar a responder.";
  }

  if (error?.code === "failed-precondition") {
    return "Verifique se o Firestore foi criado no modo nativo e esta ativo no projeto atual.";
  }

  return "Se o problema continuar, revise a configuracao do projeto Firebase e tente novamente.";
};

export const useData = (user) => {
  const [registros, setRegistros] = useState([]);
  const [mesAtual, setMesAtual] = useState(new Date().getMonth());
  const [anoAtual, setAnoAtual] = useState(new Date().getFullYear());
  const [escalaAtual, setEscalaAtualState] = useState(ESCALA_PADRAO);
  const [escalaPersonalizada, setEscalaPersonalizada] = useState(null);
  const [tema, setTemaState] = useState(detectarTemaInicial);
  const [carregamentoInicial, setCarregamentoInicial] = useState(true);
  const [erroSincronizacao, setErroSincronizacao] = useState("");
  const [detalheErroSincronizacao, setDetalheErroSincronizacao] = useState("");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", tema);
  }, [tema]);

  const registrarErroFirebase = (contexto, error) => {
    if (!ehErroDePermissao(error)) {
      console.error(`Erro ao ${contexto}:`, error);
    }

    setErroSincronizacao(obterMensagemErroFirebase(contexto, error));
    setDetalheErroSincronizacao(obterDetalheErroFirebase(error));
  };

  const limparErroSincronizacao = () => {
    setErroSincronizacao("");
    setDetalheErroSincronizacao("");
  };

  const executarOperacaoRemota = async (contexto, operacao, onError) => {
    try {
      limparErroSincronizacao();
      return await operacao();
    } catch (error) {
      if (onError) onError();
      registrarErroFirebase(contexto, error);
      return false;
    }
  };

  useEffect(() => {
    if (!user) {
      setRegistros([]);
      setEscalaAtualState(ESCALA_PADRAO);
      setEscalaPersonalizada(null);
      setTemaState(detectarTemaInicial());
      limparErroSincronizacao();
      setCarregamentoInicial(false);
      return undefined;
    }

    setCarregamentoInicial(true);
    limparErroSincronizacao();

    let recebeuRegistros = false;
    let recebeuConfiguracoes = false;
    const marcarPronto = () => {
      if (recebeuRegistros && recebeuConfiguracoes) {
        setCarregamentoInicial(false);
      }
    };

    const unsubscribe = FirebaseDataService.subscribeToUserData({
      uid: user.uid,
      onRegistros: (dados) => {
        recebeuRegistros = true;
        setRegistros(DateUtils.normalizarRegistros(dados));
        marcarPronto();
      },
      onSettings: (configuracoes) => {
        recebeuConfiguracoes = true;

        if (configuracoes) {
          setEscalaAtualState(configuracoes.escalaAtual || ESCALA_PADRAO);
          setEscalaPersonalizada(configuracoes.escalaPersonalizada || null);
          setTemaState(configuracoes.tema || detectarTemaInicial());
        } else {
          setEscalaAtualState(ESCALA_PADRAO);
          setEscalaPersonalizada(null);
          setTemaState(detectarTemaInicial());
        }

        marcarPronto();
      },
      onError: (error) => {
        recebeuRegistros = true;
        recebeuConfiguracoes = true;
        registrarErroFirebase("sincronizar seus dados", error);
        setCarregamentoInicial(false);
      },
    });

    return unsubscribe;
  }, [user]);

  const escalaInfoAtual = useMemo(
    () => DateUtils.obterEscalaInfo(escalaAtual, escalaPersonalizada),
    [escalaAtual, escalaPersonalizada]
  );

  const registrosMes = useMemo(
    () =>
      registros
        .filter((registro) => DateUtils.isMesmoPeriodo(registro.data, mesAtual, anoAtual))
        .sort((a, b) => a.data.localeCompare(b.data)),
    [registros, mesAtual, anoAtual]
  );

  const resumo = useMemo(() => {
    let totalExtras = 0;
    let totalDebito = 0;
    let horasTrabalhadasTotal = 0;
    let diasTrabalhados = 0;

    registrosMes.forEach((registro) => {
      const horasTrabalhadas = DateUtils.calcularHorasTrabalhadas(
        registro.entrada,
        registro.saida,
        registro.inicioIntervalo,
        registro.fimIntervalo
      );

      if (horasTrabalhadas > 0) {
        diasTrabalhados += 1;
        horasTrabalhadasTotal += horasTrabalhadas;

        const diferenca = horasTrabalhadas - escalaInfoAtual.horasPorDia;
        if (diferenca > 0) totalExtras += diferenca;
        else if (diferenca < 0) totalDebito += Math.abs(diferenca);
      }
    });

    const diasUteis = DateUtils.obterDiasUteis(
      mesAtual,
      anoAtual,
      escalaAtual,
      escalaPersonalizada
    );
    const horasEsperadas = DateUtils.calcularHorasEsperadas(
      mesAtual,
      anoAtual,
      escalaAtual,
      escalaPersonalizada
    );

    return {
      totalExtras,
      totalDebito,
      saldoFinal: totalExtras - totalDebito,
      horasTrabalhadasTotal,
      diasUteis,
      diasRegistrados: registrosMes.length,
      diasTrabalhados,
      horasEsperadas,
      percentualCumprido:
        horasEsperadas > 0
          ? Number(((horasTrabalhadasTotal / horasEsperadas) * 100).toFixed(1))
          : 0,
      pendenciasDeRegistro: registrosMes.length - diasTrabalhados,
      escalaInfo: escalaInfoAtual,
    };
  }, [registrosMes, mesAtual, anoAtual, escalaAtual, escalaInfoAtual, escalaPersonalizada]);

  const salvarConfiguracoes = async (configuracoes) => {
    if (!user) return false;

    return executarOperacaoRemota("salvar suas preferencias", () =>
      FirebaseDataService.salvarConfiguracoes(user.uid, configuracoes)
    );
  };

  const setTema = async (novoTema) => {
    const temaAnterior = tema;
    setTemaState(novoTema);

    const sucesso = await salvarConfiguracoes({ tema: novoTema });
    if (!sucesso) {
      setTemaState(temaAnterior);
    }
  };

  const setEscalaAtual = async (novaEscala) => {
    const escalaAnterior = escalaAtual;
    setEscalaAtualState(novaEscala);

    const sucesso = await salvarConfiguracoes({ escalaAtual: novaEscala });
    if (!sucesso) {
      setEscalaAtualState(escalaAnterior);
    }
  };

  const atualizarEscalaPersonalizada = async (novaConfiguracao) => {
    const escalaAnterior = escalaAtual;
    const personalizadaAnterior = escalaPersonalizada;

    setEscalaPersonalizada(novaConfiguracao);
    setEscalaAtualState("escala_personalizada");

    const sucesso = await salvarConfiguracoes({
      escalaAtual: "escala_personalizada",
      escalaPersonalizada: novaConfiguracao,
    });

    if (!sucesso) {
      setEscalaAtualState(escalaAnterior);
      setEscalaPersonalizada(personalizadaAnterior);
    }
  };

  const obterEscalaPersonalizada = () => escalaPersonalizada;

  const adicionarRegistro = async () => {
    if (!user) return;

    const proximaData = DateUtils.encontrarProximaDataDisponivel(
      registros,
      mesAtual,
      anoAtual,
      escalaAtual,
      escalaPersonalizada
    );

    if (!proximaData) {
      alert("Nao ha mais dias uteis livres neste periodo.");
      return;
    }

    await executarOperacaoRemota("criar um novo registro", () =>
      FirebaseDataService.salvarRegistro(user.uid, {
        id: proximaData,
        data: proximaData,
        entrada: "",
        saida: "",
        inicioIntervalo: "",
        fimIntervalo: "",
      })
    );
  };

  const removerRegistro = async (id) => {
    if (!user) return;

    const registro = registros.find((item) => item.id === id);
    if (!registro) return;

    const confirmacao = window.confirm(
      "Tem certeza que deseja excluir este registro?\n\nEsta acao nao pode ser desfeita."
    );

    if (!confirmacao) return;

    await executarOperacaoRemota("remover este registro", () =>
      FirebaseDataService.removerRegistro(user.uid, registro.data)
    );
  };

  const atualizarRegistro = async (id, campo, valor) => {
    if (!user) return false;

    const registroAtual = registros.find((registro) => registro.id === id);
    if (!registroAtual) return false;

    let proximoRegistro = { ...registroAtual, [campo]: valor };

    if (campo === "data") {
      const dataNormalizada = DateUtils.normalizarDataChave(valor);

      if (!dataNormalizada) {
        alert("A data informada e invalida.");
        return false;
      }

      if (!DateUtils.isMesmoPeriodo(dataNormalizada, mesAtual, anoAtual)) {
        alert("A data precisa permanecer dentro do mes selecionado.");
        return false;
      }

      const existeOutroRegistro = registros.some(
        (registro) => registro.id !== id && registro.data === dataNormalizada
      );

      if (existeOutroRegistro) {
        alert("Ja existe um registro para essa data.");
        return false;
      }

      proximoRegistro = {
        ...registroAtual,
        data: dataNormalizada,
        entrada: registroAtual.entrada
          ? DateUtils.criarDataHoraLocal(
              dataNormalizada,
              DateUtils.extrairHorario(registroAtual.entrada)
            )
          : "",
        saida: registroAtual.saida
          ? DateUtils.criarDataHoraLocal(
              dataNormalizada,
              DateUtils.extrairHorario(registroAtual.saida)
            )
          : "",
        inicioIntervalo: registroAtual.inicioIntervalo
          ? DateUtils.criarDataHoraLocal(
              dataNormalizada,
              DateUtils.extrairHorario(registroAtual.inicioIntervalo)
            )
          : "",
        fimIntervalo: registroAtual.fimIntervalo
          ? DateUtils.criarDataHoraLocal(
              dataNormalizada,
              DateUtils.extrairHorario(registroAtual.fimIntervalo)
            )
          : "",
      };
    }

    const registroNormalizado = DateUtils.normalizarRegistro(proximoRegistro);
    if (!registroNormalizado) return false;

    const sucesso = await executarOperacaoRemota(
      "atualizar este registro",
      () =>
        FirebaseDataService.atualizarRegistro(user.uid, {
          anterior: registroAtual,
          proximo: registroNormalizado,
        })
    );

    return Boolean(sucesso);
  };

  const atualizarHorarioRegistro = async (id, campo, valor) => {
    const registro = registros.find((item) => item.id === id);
    if (!registro) return;

    await atualizarRegistro(
      id,
      campo,
      valor ? DateUtils.criarDataHoraLocal(registro.data, valor) : ""
    );
  };

  const substituirRegistros = async (novosRegistros) => {
    if (!user) return;

    await executarOperacaoRemota("importar seus registros", () =>
      FirebaseDataService.substituirRegistros(user.uid, novosRegistros)
    );
  };

  const limparDados = async () => {
    if (!user) return;

    const primeiraConfirmacao = window.confirm(
      "Tem certeza que deseja limpar todos os registros salvos na sua conta?"
    );
    if (!primeiraConfirmacao) return;

    const segundaConfirmacao = window.confirm(
      "Confirmacao final: todos os registros deste usuario serao removidos."
    );
    if (!segundaConfirmacao) return;

    await executarOperacaoRemota("limpar seus registros", () =>
      FirebaseDataService.limparDados(user.uid)
    );
  };

  return {
    registros,
    mesAtual,
    setMesAtual,
    anoAtual,
    setAnoAtual,
    escalaAtual,
    setEscalaAtual,
    escalaPersonalizada,
    registrosMes,
    resumo,
    tema,
    setTema,
    carregamentoInicial,
    erroSincronizacao,
    detalheErroSincronizacao,
    regrasFirestoreSugeridas: FIRESTORE_RULES_SUGERIDAS,
    atualizarEscalaPersonalizada,
    obterEscalaPersonalizada,
    adicionarRegistro,
    removerRegistro,
    atualizarRegistro,
    atualizarHorarioRegistro,
    substituirRegistros,
    limparDados,
  };
};
