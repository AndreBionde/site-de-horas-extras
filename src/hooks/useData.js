import { useState, useEffect, useMemo } from 'react';
import { ESCALAS_TRABALHO, ESCALA_PADRAO, STORAGE_KEYS } from '../constants/constants';
import { DateUtils } from '../utils/dateUtils';

/**
 * Hook personalizado para gerenciamento de dados com suporte a escalas personalizadas
 * 
 * Versão atualizada com:
 * - Suporte completo a escalas personalizadas
 * - Cálculos dinâmicos baseados na escala ativa
 * - Sincronização com localStorage
 */
export const useData = () => {
  const [registros, setRegistros] = useState([]);
  const [mesAtual, setMesAtual] = useState(new Date().getMonth());
  const [anoAtual, setAnoAtual] = useState(new Date().getFullYear());
  const [escalaAtual, setEscalaAtual] = useState(ESCALA_PADRAO);
  const [carregamentoInicial, setCarregamentoInicial] = useState(true);

  // Carregar dados do localStorage na inicialização
  useEffect(() => {
    // Carregar registros
    const dados = localStorage.getItem(STORAGE_KEYS.REGISTROS);
    if (dados) {
      try {
        const registrosSalvos = JSON.parse(dados);
        console.log("Carregando dados do localStorage:", registrosSalvos.length, "registros");
        setRegistros(Array.isArray(registrosSalvos) ? registrosSalvos : []);
      } catch (error) {
        console.error("Erro ao carregar dados do localStorage:", error);
        setRegistros([]);
      }
    }

    // Carregar escala de trabalho
    const escalaSalva = localStorage.getItem(STORAGE_KEYS.ESCALA_TRABALHO);
    if (escalaSalva) {
      // Verificar se a escala existe ou se é personalizada
      const escalaExiste = ESCALAS_TRABALHO.find(e => e.id === escalaSalva);
      const temEscalaPersonalizada = escalaSalva === 'escala_personalizada' && 
        localStorage.getItem(STORAGE_KEYS.ESCALA_PERSONALIZADA);
      
      if (escalaExiste || temEscalaPersonalizada) {
        setEscalaAtual(escalaSalva);
        console.log("Carregando escala salva:", escalaSalva);
      } else {
        console.warn("Escala salva não encontrada, usando padrão");
        setEscalaAtual(ESCALA_PADRAO);
      }
    }

    setCarregamentoInicial(false);
  }, []);

  // Salvar registros no localStorage sempre que mudarem
  useEffect(() => {
    if (!carregamentoInicial) {
      console.log("Salvando dados no localStorage:", registros.length, "registros");
      localStorage.setItem(STORAGE_KEYS.REGISTROS, JSON.stringify(registros));
    }
  }, [registros, carregamentoInicial]);

  // Salvar escala de trabalho no localStorage sempre que mudar
  useEffect(() => {
    if (!carregamentoInicial) {
      console.log("Salvando escala de trabalho:", escalaAtual);
      localStorage.setItem(STORAGE_KEYS.ESCALA_TRABALHO, escalaAtual);
    }
  }, [escalaAtual, carregamentoInicial]);

  // Filtrar registros do mês atual
  const registrosMes = useMemo(() => {
    const filtrados = registros
      .filter((reg) => {
        const data = new Date(reg.data + "T00:00:00");
        const registroMes = data.getMonth();
        const registroAno = data.getFullYear();
        return registroMes === mesAtual && registroAno === anoAtual;
      })
      .sort((a, b) => new Date(a.data) - new Date(b.data));
    
    console.log(`Filtrados ${filtrados.length} registros para ${mesAtual + 1}/${anoAtual}`);
    return filtrados;
  }, [registros, mesAtual, anoAtual]);

  // Calcular resumo do mês com base na escala atual
  const resumo = useMemo(() => {
    const escalaInfo = DateUtils.obterEscalaInfo(escalaAtual);
    let totalExtras = 0;
    let totalDebito = 0;
    let horasTrabalhadasTotal = 0;

    console.log(`Calculando resumo com escala: ${escalaInfo.nome}`);
    console.log(`Jornada diária: ${escalaInfo.horasPorDia / 60}h`);

    registrosMes.forEach((registro) => {
      const horasTrabalhadas = DateUtils.calcularHorasTrabalhadas(
        registro.entrada, 
        registro.saida,
        registro.inicioIntervalo,
        registro.fimIntervalo
      );
      
      horasTrabalhadasTotal += horasTrabalhadas;
      const diferenca = horasTrabalhadas - escalaInfo.horasPorDia;

      if (horasTrabalhadas > 0) {
        if (diferenca > 0) {
          totalExtras += diferenca;
        } else if (diferenca < 0) {
          totalDebito += Math.abs(diferenca);
        }
      }
    });

    const diasUteis = DateUtils.obterDiasUteis(mesAtual, anoAtual, escalaAtual);
    const horasEsperadas = DateUtils.calcularHorasEsperadas(mesAtual, anoAtual, escalaAtual);
    const percentualCumprido = horasEsperadas > 0 ? 
      ((horasTrabalhadasTotal / horasEsperadas) * 100).toFixed(1) : 0;

    const saldoFinal = totalExtras - totalDebito;

    const resumoFinal = {
      totalExtras,
      totalDebito,
      saldoFinal,
      horasTrabalhadasTotal,
      diasUteis,
      diasTrabalhados: registrosMes.length,
      horasEsperadas,
      percentualCumprido: Number(percentualCumprido),
      escalaInfo, // Incluir informações da escala no resumo
    };

    console.log("Resumo calculado:", {
      diasTrabalhados: resumoFinal.diasTrabalhados,
      diasUteis: resumoFinal.diasUteis,
      horasTrabalhadasTotal: (resumoFinal.horasTrabalhadasTotal / 60).toFixed(1) + 'h',
      saldoFinal: (resumoFinal.saldoFinal / 60).toFixed(1) + 'h',
      percentualCumprido: resumoFinal.percentualCumprido + '%'
    });

    return resumoFinal;
  }, [registrosMes, mesAtual, anoAtual, escalaAtual]);

  // Função para atualizar escala personalizada
  const atualizarEscalaPersonalizada = (novaConfiguracao) => {
    console.log("Atualizando escala personalizada:", novaConfiguracao);
    
    // Salvar configuração no localStorage
    localStorage.setItem(STORAGE_KEYS.ESCALA_PERSONALIZADA, JSON.stringify(novaConfiguracao));
    
    // Atualizar escala atual se necessário
    if (escalaAtual === 'escala_personalizada') {
      // Forçar recálculo do resumo
      setEscalaAtual('escala_personalizada');
    }
  };

  // Função para verificar se escala personalizada está configurada
  const escalaPersonalizadaConfigurada = () => {
    const config = localStorage.getItem(STORAGE_KEYS.ESCALA_PERSONALIZADA);
    return !!config;
  };

  // Função para obter configuração da escala personalizada
  const obterEscalaPersonalizada = () => {
    const config = localStorage.getItem(STORAGE_KEYS.ESCALA_PERSONALIZADA);
    if (config) {
      try {
        return JSON.parse(config);
      } catch (error) {
        console.error("Erro ao carregar escala personalizada:", error);
        return null;
      }
    }
    return null;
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
    // Novas funções para escala personalizada
    atualizarEscalaPersonalizada,
    escalaPersonalizadaConfigurada,
    obterEscalaPersonalizada
  };
};