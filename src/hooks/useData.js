import { useEffect, useMemo, useState } from "react";
import {
  ESCALAS_TRABALHO,
  ESCALA_PADRAO,
  STORAGE_KEYS,
} from "../constants/constants";
import { DateUtils } from "../utils/dateUtils";

export const useData = () => {
  const [registros, setRegistros] = useState([]);
  const [mesAtual, setMesAtual] = useState(new Date().getMonth());
  const [anoAtual, setAnoAtual] = useState(new Date().getFullYear());
  const [escalaAtual, setEscalaAtual] = useState(ESCALA_PADRAO);
  const [carregamentoInicial, setCarregamentoInicial] = useState(true);

  useEffect(() => {
    try {
      const dadosSalvos = localStorage.getItem(STORAGE_KEYS.REGISTROS);
      if (dadosSalvos) {
        const registrosSalvos = JSON.parse(dadosSalvos);
        setRegistros(DateUtils.normalizarRegistros(registrosSalvos));
      }
    } catch (error) {
      console.error("Erro ao carregar registros salvos:", error);
      setRegistros([]);
    }

    try {
      const escalaSalva = localStorage.getItem(STORAGE_KEYS.ESCALA_TRABALHO);
      if (escalaSalva) {
        const escalaExiste = ESCALAS_TRABALHO.some(
          (escala) => escala.id === escalaSalva
        );
        const temEscalaPersonalizada =
          escalaSalva === "escala_personalizada" &&
          Boolean(localStorage.getItem(STORAGE_KEYS.ESCALA_PERSONALIZADA));

        if (escalaExiste || temEscalaPersonalizada) {
          setEscalaAtual(escalaSalva);
        }
      }
    } catch (error) {
      console.error("Erro ao carregar escala salva:", error);
      setEscalaAtual(ESCALA_PADRAO);
    } finally {
      setCarregamentoInicial(false);
    }
  }, []);

  useEffect(() => {
    if (!carregamentoInicial) {
      localStorage.setItem(STORAGE_KEYS.REGISTROS, JSON.stringify(registros));
    }
  }, [registros, carregamentoInicial]);

  useEffect(() => {
    if (!carregamentoInicial) {
      localStorage.setItem(STORAGE_KEYS.ESCALA_TRABALHO, escalaAtual);
    }
  }, [escalaAtual, carregamentoInicial]);

  const registrosMes = useMemo(
    () =>
      registros
        .filter((registro) => DateUtils.isMesmoPeriodo(registro.data, mesAtual, anoAtual))
        .sort((a, b) => a.data.localeCompare(b.data)),
    [registros, mesAtual, anoAtual]
  );

  const resumo = useMemo(() => {
    const escalaInfo = DateUtils.obterEscalaInfo(escalaAtual);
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

        const diferenca = horasTrabalhadas - escalaInfo.horasPorDia;
        if (diferenca > 0) totalExtras += diferenca;
        else if (diferenca < 0) totalDebito += Math.abs(diferenca);
      }
    });

    const diasUteis = DateUtils.obterDiasUteis(mesAtual, anoAtual, escalaAtual);
    const horasEsperadas = DateUtils.calcularHorasEsperadas(
      mesAtual,
      anoAtual,
      escalaAtual
    );
    const percentualCumprido =
      horasEsperadas > 0
        ? Number(((horasTrabalhadasTotal / horasEsperadas) * 100).toFixed(1))
        : 0;

    return {
      totalExtras,
      totalDebito,
      saldoFinal: totalExtras - totalDebito,
      horasTrabalhadasTotal,
      diasUteis,
      diasRegistrados: registrosMes.length,
      diasTrabalhados,
      horasEsperadas,
      percentualCumprido,
      pendenciasDeRegistro: registrosMes.length - diasTrabalhados,
      escalaInfo,
    };
  }, [registrosMes, mesAtual, anoAtual, escalaAtual]);

  const atualizarEscalaPersonalizada = (novaConfiguracao) => {
    localStorage.setItem(
      STORAGE_KEYS.ESCALA_PERSONALIZADA,
      JSON.stringify(novaConfiguracao)
    );

    setEscalaAtual("escala_personalizada");
  };

  const escalaPersonalizadaConfigurada = () =>
    Boolean(localStorage.getItem(STORAGE_KEYS.ESCALA_PERSONALIZADA));

  const obterEscalaPersonalizada = () => {
    const config = localStorage.getItem(STORAGE_KEYS.ESCALA_PERSONALIZADA);
    if (!config) return null;

    try {
      return JSON.parse(config);
    } catch (error) {
      console.error("Erro ao carregar escala personalizada:", error);
      return null;
    }
  };

  return {
    registros,
    setRegistros,
    mesAtual,
    setMesAtual,
    anoAtual,
    setAnoAtual,
    escalaAtual,
    setEscalaAtual,
    registrosMes,
    resumo,
    carregamentoInicial,
    atualizarEscalaPersonalizada,
    escalaPersonalizadaConfigurada,
    obterEscalaPersonalizada,
  };
};
