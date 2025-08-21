import { ESCALAS_TRABALHO, ESCALA_PADRAO, STORAGE_KEYS } from '../constants/constants';

/**
 * DateUtils - Biblioteca completa de utilitários para manipulação de datas e cálculos temporais
 * 
 * Versão atualizada com suporte a:
 * - Turnos noturnos (entrada em um dia, saída no próximo)
 * - Intervalos personalizáveis
 * - Escalas de trabalho dinâmicas
 * - Validações avançadas
 */
export const DateUtils = {

  // ===============================
  // FORMATAÇÃO E APRESENTAÇÃO
  // ===============================

  /**
   * Formata data para o padrão brasileiro (DD/MM/AAAA)
   */
  formatarData: (data) => {
    if (!data) return '';
    
    try {
      const dateObj = typeof data === 'string' 
        ? new Date(data + "T00:00:00") 
        : new Date(data);
        
      if (isNaN(dateObj.getTime())) {
        console.warn(`⚠️ Data inválida recebida: ${data}`);
        return '';
      }
      
      return dateObj.toLocaleDateString('pt-BR');
      
    } catch (error) {
      console.error('❌ Erro ao formatar data:', error, 'Input:', data);
      return '';
    }
  },

  /**
   * Formata horário para exibição no formato 24h (HH:MM)
   */
  formatarHora: (hora) => {
    if (!hora) return '';
    
    try {
      const dateObj = new Date(hora);
      
      if (isNaN(dateObj.getTime())) {
        console.warn(`⚠️ Horário inválido recebido: ${hora}`);
        return '';
      }
      
      return dateObj.toLocaleTimeString('pt-BR', { 
        hour: '2-digit', 
        minute: '2-digit',
        timeZone: 'America/Sao_Paulo'
      });
      
    } catch (error) {
      console.error('❌ Erro ao formatar hora:', error, 'Input:', hora);
      return '';
    }
  },

  /**
   * Formata duração em minutos para formato legível
   */
  formatarMinutos: (minutos) => {
    if (minutos === 0) return '0:00h';
    
    const horas = Math.floor(Math.abs(minutos) / 60);
    const minutosRestantes = Math.abs(minutos) % 60;
    const sinal = minutos < 0 ? '-' : minutos > 0 ? '+' : '';
    
    return `${sinal}${horas}:${minutosRestantes.toString().padStart(2, '0')}h`;
  },

  // ===============================
  // CÁLCULOS DE JORNADA TRABALHADA
  // ===============================

  /**
   * Calcula duração total trabalhada entre horários de entrada e saída
   * com suporte a turnos noturnos e intervalos
   */
  calcularHorasTrabalhadas: (entrada, saida, inicioIntervalo = null, fimIntervalo = null) => {
    if (!entrada || !saida) {
      return 0;
    }
    
    try {
      const entradaDate = new Date(entrada);
      const saidaDate = new Date(saida);
      
      if (isNaN(entradaDate.getTime()) || isNaN(saidaDate.getTime())) {
        console.warn('⚠️ Horários inválidos detectados:', { entrada, saida });
        return 0;
      }
      
      let diferencaMs = saidaDate.getTime() - entradaDate.getTime();
      
      // Suporte a turno noturno: se saída é "antes" da entrada, adicionar 24h
      if (diferencaMs < 0) {
        diferencaMs += 24 * 60 * 60 * 1000; // Adicionar 24 horas
        console.log('🌙 Turno noturno detectado, ajustando cálculo');
      }
      
      let minutosTrabalhados = Math.floor(diferencaMs / (1000 * 60));
      
      // Subtrair intervalo se fornecido
      if (inicioIntervalo && fimIntervalo) {
        const intervaloMinutos = DateUtils.calcularIntervalo(inicioIntervalo, fimIntervalo, entrada);
        minutosTrabalhados -= intervaloMinutos;
        console.log(`⏰ Descontando ${intervaloMinutos} minutos de intervalo`);
      }
      
      // Validar se não é uma jornada excessivamente longa
      if (minutosTrabalhados > 16 * 60) {
        console.warn(`⚠️ Jornada muito longa detectada: ${(minutosTrabalhados / 60).toFixed(1)}h`);
      }
      
      // Garantir que não retorne valor negativo
      return Math.max(0, minutosTrabalhados);
      
    } catch (error) {
      console.error('❌ Erro ao calcular horas trabalhadas:', error, { entrada, saida });
      return 0;
    }
  },

  /**
   * Calcula duração do intervalo em minutos
   */
  calcularIntervalo: (inicioIntervalo, fimIntervalo, dataReferencia) => {
    if (!inicioIntervalo || !fimIntervalo) {
      return 0;
    }

    try {
      // Se os horários são apenas HH:MM, usar a data de referência
      let inicioDate, fimDate;
      
      if (typeof inicioIntervalo === 'string' && inicioIntervalo.length === 5) {
        // Formato HH:MM
        const dataRef = new Date(dataReferencia);
        const [horaInicio, minInicio] = inicioIntervalo.split(':').map(Number);
        inicioDate = new Date(dataRef);
        inicioDate.setHours(horaInicio, minInicio, 0, 0);
      } else {
        inicioDate = new Date(inicioIntervalo);
      }

      if (typeof fimIntervalo === 'string' && fimIntervalo.length === 5) {
        // Formato HH:MM
        const dataRef = new Date(dataReferencia);
        const [horaFim, minFim] = fimIntervalo.split(':').map(Number);
        fimDate = new Date(dataRef);
        fimDate.setHours(horaFim, minFim, 0, 0);
      } else {
        fimDate = new Date(fimIntervalo);
      }

      if (isNaN(inicioDate.getTime()) || isNaN(fimDate.getTime())) {
        console.warn('⚠️ Horários de intervalo inválidos:', { inicioIntervalo, fimIntervalo });
        return 0;
      }

      let diferencaMs = fimDate.getTime() - inicioDate.getTime();
      
      // Se fim é "antes" do início, pode ser que o intervalo cruze meia-noite
      if (diferencaMs < 0) {
        diferencaMs += 24 * 60 * 60 * 1000;
      }

      const minutosIntervalo = Math.floor(diferencaMs / (1000 * 60));
      
      // Validar duração do intervalo (não pode ser mais que 4 horas)
      if (minutosIntervalo > 4 * 60) {
        console.warn(`⚠️ Intervalo muito longo: ${minutosIntervalo} minutos`);
        return 0;
      }

      return Math.max(0, minutosIntervalo);

    } catch (error) {
      console.error('❌ Erro ao calcular intervalo:', error);
      return 0;
    }
  },

  // ===============================
  // INTEGRAÇÃO COM ESCALAS DE TRABALHO
  // ===============================

  /**
   * Obtém configuração completa da escala de trabalho
   * com suporte a escala personalizada
   */
  obterEscalaInfo: (escalaId) => {
    if (!escalaId) {
      console.warn('⚠️ ID de escala não fornecido, usando escala padrão');
      escalaId = ESCALA_PADRAO;
    }
    
    // Se for escala personalizada, carregar do localStorage
    if (escalaId === 'escala_personalizada') {
      const configPersonalizada = localStorage.getItem(STORAGE_KEYS.ESCALA_PERSONALIZADA);
      if (configPersonalizada) {
        try {
          const config = JSON.parse(configPersonalizada);
          console.log('📋 Carregando escala personalizada:', config.nome);
          return config;
        } catch (error) {
          console.warn('⚠️ Erro ao carregar escala personalizada:', error);
        }
      }
    }
    
    // Buscar escala no array de escalas disponíveis
    const escala = ESCALAS_TRABALHO.find(e => e.id === escalaId);
    
    if (!escala) {
      console.warn(`⚠️ Escala '${escalaId}' não encontrada, usando fallback`);
      return ESCALAS_TRABALHO[1] || { // Usar escala 6x1 como fallback
        id: 'fallback',
        nome: 'Padrão',
        descricao: 'Escala padrão de fallback',
        horasPorDia: 420, // 7 horas
        horasSemana: 42,
        diasUteis: [1, 2, 3, 4, 5, 6], // Segunda a sábado
        temIntervalo: true,
        intervaloMinutos: 60
      };
    }
    
    return escala;
  },

  /**
   * Calcula quantidade de dias úteis no mês baseado na escala
   */
  obterDiasUteis: (mes, ano, escalaId = ESCALA_PADRAO) => {
    try {
      const escalaInfo = DateUtils.obterEscalaInfo(escalaId);
      const diasNoMes = new Date(ano, mes + 1, 0).getDate();
      let diasUteis = 0;
      
      for (let dia = 1; dia <= diasNoMes; dia++) {
        const data = new Date(ano, mes, dia);
        const diaSemana = data.getDay();
        
        if (escalaInfo.diasUteis.includes(diaSemana)) {
          diasUteis++;
        }
      }
      
      console.log(`📅 ${diasUteis} dias úteis em ${mes + 1}/${ano} (${escalaInfo.nome})`);
      return diasUteis;
      
    } catch (error) {
      console.error('❌ Erro ao calcular dias úteis:', error);
      return 0;
    }
  },

  /**
   * Calcula total de horas que deveriam ser trabalhadas no mês
   */
  calcularHorasEsperadas: (mes, ano, escalaId = ESCALA_PADRAO) => {
    const diasUteis = DateUtils.obterDiasUteis(mes, ano, escalaId);
    const escalaInfo = DateUtils.obterEscalaInfo(escalaId);
    
    const horasEsperadas = diasUteis * escalaInfo.horasPorDia;
    
    console.log(`🎯 Meta mensal: ${(horasEsperadas / 60).toFixed(1)}h (${diasUteis} dias × ${escalaInfo.horasPorDia / 60}h)`);
    return horasEsperadas;
  },

  // ===============================
  // VALIDAÇÕES E CONSISTÊNCIA
  // ===============================

  /**
   * Valida consistência de horários com suporte a turno noturno
   */
  validarHorarios: (entrada, saida, inicioIntervalo = null, fimIntervalo = null) => {
    // Permitir horários vazios
    if (!entrada || !saida) {
      return { valido: true, mensagem: '' };
    }
    
    try {
      const entradaDate = new Date(entrada);
      const saidaDate = new Date(saida);
      
      if (isNaN(entradaDate.getTime()) || isNaN(saidaDate.getTime())) {
        return { 
          valido: false, 
          mensagem: 'Horários com formato inválido detectados' 
        };
      }
      
      let diferencaMs = saidaDate.getTime() - entradaDate.getTime();
      
      // Ajustar para turno noturno
      if (diferencaMs < 0) {
        diferencaMs += 24 * 60 * 60 * 1000;
      }
      
      const minutos = Math.floor(diferencaMs / (1000 * 60));

      // Validar duração mínima e máxima
      if (minutos < 30) {
        return { valido: false, mensagem: 'Jornada muito curta (menos de 30 minutos)' };
      }

      if (minutos > 16 * 60) {
        return { valido: false, mensagem: 'Jornada superior a 16h - verifique os horários' };
      }

      // Validar intervalo se fornecido
      if (inicioIntervalo && fimIntervalo) {
        const intervaloMinutos = DateUtils.calcularIntervalo(inicioIntervalo, fimIntervalo, entrada);
        
        if (intervaloMinutos > minutos) {
          return { valido: false, mensagem: 'Intervalo não pode ser maior que a jornada' };
        }

        if (intervaloMinutos > 4 * 60) {
          return { valido: false, mensagem: 'Intervalo muito longo (máximo 4 horas)' };
        }
      }

      return { valido: true, mensagem: '' };
      
    } catch (error) {
      console.error('❌ Erro na validação de horários:', error);
      return { 
        valido: false, 
        mensagem: 'Erro interno na validação dos horários' 
      };
    }
  },

  /**
   * Detecta se é um turno noturno
   */
  ehTurnoNoturno: (entrada, saida) => {
    if (!entrada || !saida) return false;
    
    try {
      const entradaDate = new Date(entrada);
      const saidaDate = new Date(saida);
      
      // Se a saída é "antes" da entrada, é turno noturno
      return saidaDate.getTime() < entradaDate.getTime();
    } catch {
      return false;
    }
  },

  // ===============================
  // GERAÇÃO DE DATASETS PARA GRÁFICOS
  // ===============================

  /**
   * Gera dataset completo para visualizações gráficas
   */
  gerarDadosGraficos: (registros, mes, ano, escalaId = ESCALA_PADRAO) => {
    console.log('📊 Gerando dataset para gráficos...');
    console.log(`📅 Período: ${mes + 1}/${ano}`);
    console.log(`📋 Registros disponíveis: ${registros?.length || 0}`);
    
    const diasNoMes = new Date(ano, mes + 1, 0).getDate();
    const escalaInfo = DateUtils.obterEscalaInfo(escalaId);
    const metaDiaria = escalaInfo.horasPorDia;
    
    console.log(`🎯 Meta diária: ${(metaDiaria / 60).toFixed(1)}h`);
    console.log(`📅 Total de dias no mês: ${diasNoMes}`);
    
    const dadosProcessados = [];
    
    if (registros?.length > 0) {
      console.log('📋 Estrutura do registro:', Object.keys(registros[0]));
    }
    
    for (let dia = 1; dia <= diasNoMes; dia++) {
      const dataISO = `${ano}-${(mes + 1).toString().padStart(2, '0')}-${dia.toString().padStart(2, '0')}`;
      
      const registroEncontrado = registros?.find(registro => {
        const match = registro.data === dataISO;
        
        if (dia <= 3) {
          console.log(`🔍 Dia ${dia}: buscando '${dataISO}' → ${match ? '✅ encontrado' : '❌ não encontrado'}`);
          if (registro.data && dia === 1) {
            console.log(`   Exemplo de data no registro: '${registro.data}'`);
          }
        }
        
        return match;
      });
      
      // Calcular horas trabalhadas incluindo intervalos
      const horasTrabalhadasMinutos = registroEncontrado 
        ? DateUtils.calcularHorasTrabalhadas(
            registroEncontrado.entrada, 
            registroEncontrado.saida,
            registroEncontrado.inicioIntervalo,
            registroEncontrado.fimIntervalo
          )
        : 0;
      
      const diferencaMinutos = horasTrabalhadasMinutos > 0 
        ? horasTrabalhadasMinutos - metaDiaria 
        : 0;
      
      const dataDisplay = `${dia.toString().padStart(2, '0')}/${(mes + 1).toString().padStart(2, '0')}`;
      
      const dadoDia = {
        dia,
        data: dataDisplay,
        dataCompleta: dataISO,
        horasTrabalhadas: Number((horasTrabalhadasMinutos / 60).toFixed(2)),
        horasExtras: diferencaMinutos > 0 ? Number((diferencaMinutos / 60).toFixed(2)) : 0,
        horasDebito: diferencaMinutos < 0 ? Number((Math.abs(diferencaMinutos) / 60).toFixed(2)) : 0,
        meta: Number((metaDiaria / 60).toFixed(2)),
        temRegistro: !!registroEncontrado,
        ehTurnoNoturno: registroEncontrado ? DateUtils.ehTurnoNoturno(registroEncontrado.entrada, registroEncontrado.saida) : false,
        produtividade: metaDiaria > 0 ? Number(((horasTrabalhadasMinutos / metaDiaria) * 100).toFixed(1)) : 0,
        status: horasTrabalhadasMinutos === 0 ? 'sem-registro' : 
                diferencaMinutos > 0 ? 'extras' : 
                diferencaMinutos < 0 ? 'debito' : 'meta'
      };
      
      dadosProcessados.push(dadoDia);
      
      if (registroEncontrado || dia <= 2 || dia >= diasNoMes - 1) {
        const emoji = registroEncontrado ? (dadoDia.ehTurnoNoturno ? '🌙' : '✅') : '⭕';
        console.log(`${emoji} Dia ${dia}: ${dadoDia.horasTrabalhadas}h (${dadoDia.status})`);
      }
    }
    
    const diasComRegistros = dadosProcessados.filter(d => d.temRegistro).length;
    const totalHoras = dadosProcessados.reduce((acc, d) => acc + d.horasTrabalhadas, 0);
    const turnosNoturnos = dadosProcessados.filter(d => d.ehTurnoNoturno).length;
    
    console.log(`📊 Dataset gerado com sucesso:`);
    console.log(`   • ${dadosProcessados.length} dias processados`);
    console.log(`   • ${diasComRegistros} dias com registros`);
    console.log(`   • ${turnosNoturnos} turnos noturnos detectados`);
    console.log(`   • ${totalHoras.toFixed(1)}h total trabalhadas`);
    
    return dadosProcessados;
  },

  // ===============================
  // UTILITÁRIOS AUXILIARES
  // ===============================

  /**
   * Converte string de horário (HH:MM) para minutos desde meia-noite
   */
  converterHorarioParaMinutos: (horario) => {
    if (!horario || typeof horario !== 'string') {
      return 0;
    }
    
    try {
      const [horas, minutos] = horario.split(':').map(Number);
      
      if (isNaN(horas) || isNaN(minutos)) {
        console.warn(`⚠️ Horário inválido: ${horario}`);
        return 0;
      }
      
      if (horas < 0 || horas > 23 || minutos < 0 || minutos > 59) {
        console.warn(`⚠️ Horário fora do intervalo válido: ${horario}`);
        return 0;
      }
      
      return (horas * 60) + minutos;
    } catch (error) {
      console.error('❌ Erro ao converter horário:', error);
      return 0;
    }
  },

  /**
   * Obtém informações sobre primeiro e último dia útil do mês
   */
  obterExtremosDiasUteis: (mes, ano, escalaId = ESCALA_PADRAO) => {
    const escalaInfo = DateUtils.obterEscalaInfo(escalaId);
    const diasNoMes = new Date(ano, mes + 1, 0).getDate();
    
    let primeiroDiaUtil = null;
    let ultimoDiaUtil = null;
    
    for (let dia = 1; dia <= diasNoMes; dia++) {
      const data = new Date(ano, mes, dia);
      const diaSemana = data.getDay();
      
      if (escalaInfo.diasUteis.includes(diaSemana)) {
        if (!primeiroDiaUtil) {
          primeiroDiaUtil = dia;
        }
        ultimoDiaUtil = dia;
      }
    }
    
    const total = DateUtils.obterDiasUteis(mes, ano, escalaId);
    
    return {
      primeiro: primeiroDiaUtil,
      ultimo: ultimoDiaUtil,
      total
    };
  },

  /**
   * Calcula estatísticas avançadas do período
   */
  calcularEstatisticas: (registros, escalaId = ESCALA_PADRAO) => {
    const estatisticasVazias = {
      mediaDiaria: 0,
      maiorJornada: 0,
      menorJornada: 0,
      diasAcimaMeta: 0,
      diasAbaixoMeta: 0,
      consistencia: 0,
      turnosNoturnos: 0
    };

    if (!Array.isArray(registros) || registros.length === 0) {
      return estatisticasVazias;
    }

    const escalaInfo = DateUtils.obterEscalaInfo(escalaId);
    
    const jornadas = registros
      .map(registro => ({
        horas: DateUtils.calcularHorasTrabalhadas(
          registro.entrada, 
          registro.saida,
          registro.inicioIntervalo,
          registro.fimIntervalo
        ),
        noturno: DateUtils.ehTurnoNoturno(registro.entrada, registro.saida)
      }))
      .filter(j => j.horas > 0);

    if (jornadas.length === 0) {
      return estatisticasVazias;
    }

    const horasArray = jornadas.map(j => j.horas);
    const totalMinutos = horasArray.reduce((acc, horas) => acc + horas, 0);
    const mediaDiaria = totalMinutos / jornadas.length;
    const maiorJornada = Math.max(...horasArray);
    const menorJornada = Math.min(...horasArray);
    
    const diasAcimaMeta = horasArray.filter(horas => horas > escalaInfo.horasPorDia).length;
    const diasAbaixoMeta = horasArray.filter(horas => horas < escalaInfo.horasPorDia).length;
    const turnosNoturnos = jornadas.filter(j => j.noturno).length;
    
    // Cálculo de consistência
    let consistencia = 0;
    if (jornadas.length > 1) {
      const variancia = horasArray.reduce((acc, horas) => {
        return acc + Math.pow(horas - mediaDiaria, 2);
      }, 0) / jornadas.length;
      
      const desvioPadrao = Math.sqrt(variancia);
      
      if (mediaDiaria > 0) {
        const coeficienteVariacao = desvioPadrao / mediaDiaria;
        consistencia = Math.max(0, Math.min(100, 100 - (coeficienteVariacao * 100)));
      }
    } else {
      consistencia = 100;
    }

    return {
      mediaDiaria: Math.round(mediaDiaria),
      maiorJornada: Math.round(maiorJornada),
      menorJornada: Math.round(menorJornada),
      diasAcimaMeta,
      diasAbaixoMeta,
      consistencia: Math.round(consistencia),
      turnosNoturnos
    };
  },

  /**
   * Gera insights automáticos baseados nos dados
   */
  gerarInsights: (resumo, estatisticas) => {
    const insights = [];
    
    // Análise de cumprimento de meta
    if (resumo.percentualCumprido >= 100) {
      insights.push(`🎯 Excelente! Você cumpriu ${resumo.percentualCumprido}% da meta mensal.`);
    } else if (resumo.percentualCumprido >= 80) {
      insights.push(`📈 Bom desempenho! ${resumo.percentualCumprido}% da meta atingida.`);
    } else {
      insights.push(`⚠️ Meta em ${resumo.percentualCumprido}%. Considere ajustar a rotina.`);
    }
    
    // Análise de saldo
    if (resumo.saldoFinal > 60) {
      insights.push(`✅ Você tem ${DateUtils.formatarMinutos(resumo.saldoFinal)} de saldo positivo!`);
    } else if (resumo.saldoFinal < -60) {
      insights.push(`🔴 Atenção: ${DateUtils.formatarMinutos(Math.abs(resumo.saldoFinal))} em débito.`);
    }
    
    // Análise de turnos noturnos
    if (estatisticas.turnosNoturnos > 0) {
      insights.push(`🌙 ${estatisticas.turnosNoturnos} turno(s) noturno(s) registrado(s).`);
    }
    
    // Análise de consistência
    if (estatisticas.consistencia >= 80) {
      insights.push(`🔄 Sua jornada é muito consistente (${estatisticas.consistencia}%).`);
    } else if (estatisticas.consistencia < 50) {
      insights.push(`📊 Jornadas variáveis detectadas. Considere maior regularidade.`);
    }
    
    // Análise de produtividade
    const mediaHoras = estatisticas.mediaDiaria / 60;
    if (mediaHoras > (resumo.escalaInfo?.horasPorDia / 60 || 7) + 1) {
      insights.push(`💪 Média de ${mediaHoras.toFixed(1)}h/dia - acima da meta!`);
    }
    
    return insights;
  }
};