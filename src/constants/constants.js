/**
 * Constantes da Aplicação de Controle de Horas Extras
 * 
 * Este arquivo centraliza todas as configurações e constantes utilizadas
 * em toda a aplicação, facilitando manutenção e personalizações futuras.
 */

// ===============================
// CONFIGURAÇÕES DE JORNADA
// ===============================

/**
 * Jornada padrão de trabalho em minutos
 * 
 * Define quantos minutos constituem uma jornada completa de trabalho.
 * Usado como base para calcular horas extras e débitos.
 * 
 * @constant {number}
 * @default 420 (7 horas × 60 minutos)
 */
export const JORNADA_PADRAO = 7 * 60;

/**
 * Escalas de trabalho disponíveis
 * 
 * Define as diferentes jornadas que o usuário pode selecionar.
 * Cada escala contém informações sobre horas diárias e dias úteis.
 * 
 * @constant {Array<Object>}
 * @readonly
 */
export const ESCALAS_TRABALHO = [
  {
    id: 'escala_5x2_8h',
    nome: '5x2 - 8h/dia',
    descricao: 'Segunda a Sexta, 8 horas por dia',
    horasPorDia: 8 * 60,
    diasUteis: [1, 2, 3, 4, 5], // Segunda a Sexta
    horasSemana: 40,
    temIntervalo: true,
    intervaloMinutos: 60 // 1 hora de almoço
  },
  {
    id: 'escala_6x1_7h',
    nome: '6x1 - 7h/dia',
    descricao: 'Segunda a Sábado, 7 horas por dia',
    horasPorDia: 7 * 60,
    diasUteis: [1, 2, 3, 4, 5, 6], // Segunda a Sábado
    horasSemana: 42,
    temIntervalo: true,
    intervaloMinutos: 60 // 1 hora de almoço
  },
  {
    id: 'escala_5x2_6h',
    nome: '5x2 - 6h/dia',
    descricao: 'Segunda a Sexta, 6 horas por dia',
    horasPorDia: 6 * 60,
    diasUteis: [1, 2, 3, 4, 5], // Segunda a Sexta
    horasSemana: 30,
    temIntervalo: false,
    intervaloMinutos: 0 // Sem intervalo
  },
  {
    id: 'escala_12x36',
    nome: '12x36 - Plantão',
    descricao: 'Plantão de 12 horas com 36h de descanso',
    horasPorDia: 12 * 60,
    diasUteis: [1, 2, 3, 4, 5, 6, 0], // Todos os dias (plantão)
    horasSemana: 36, // Média semanal considerando os dias de folga
    temIntervalo: true,
    intervaloMinutos: 60 // 1 hora de descanso
  },
  {
    id: 'escala_noturna',
    nome: 'Noturno - 8h',
    descricao: 'Turno noturno com adicional',
    horasPorDia: 8 * 60,
    diasUteis: [1, 2, 3, 4, 5], // Segunda a Sexta
    horasSemana: 40,
    temIntervalo: true,
    intervaloMinutos: 60,
    turnoNoturno: true // Flag para identificar turno noturno
  },
  {
    id: 'escala_personalizada',
    nome: 'Personalizada',
    descricao: 'Configurar horários personalizados',
    horasPorDia: 8 * 60, // padrão inicial
    diasUteis: [1, 2, 3, 4, 5], // padrão inicial
    horasSemana: 40,
    temIntervalo: true,
    intervaloMinutos: 60,
    personalizavel: true
  }
];

/**
 * Escala padrão do sistema
 * 
 * @constant {string}
 * @default 'escala_6x1_7h'
 */
export const ESCALA_PADRAO = 'escala_6x1_7h';

/**
 * Opções de intervalo disponíveis (em minutos)
 * 
 * @constant {Array<Object>}
 * @readonly
 */
export const OPCOES_INTERVALO = [
  { valor: 0, label: 'Sem intervalo' },
  { valor: 15, label: '15 minutos' },
  { valor: 30, label: '30 minutos' },
  { valor: 45, label: '45 minutos' },
  { valor: 60, label: '1 hora' },
  { valor: 90, label: '1h30min' },
  { valor: 120, label: '2 horas' }
];

// ===============================
// CONFIGURAÇÕES DE CALENDÁRIO
// ===============================

/**
 * Lista ordenada dos meses do ano em português brasileiro
 */
export const MESES = [
  'Janeiro',    // índice 0
  'Fevereiro',  // índice 1
  'Março',      // índice 2
  'Abril',      // índice 3
  'Maio',       // índice 4
  'Junho',      // índice 5
  'Julho',      // índice 6
  'Agosto',     // índice 7
  'Setembro',   // índice 8
  'Outubro',    // índice 9
  'Novembro',   // índice 10
  'Dezembro'    // índice 11
];

/**
 * Versões abreviadas dos meses (3 caracteres)
 */
export const MESES_ABREV = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
];

// ===============================
// PALETA DE CORES
// ===============================

/**
 * Paleta de cores padronizada para gráficos e interface
 */
export const CORES = {
  // Cor primária - utilizada em elementos principais da interface
  primary: '#667eea',   // Azul gradiente elegante
  
  // Cor de sucesso - horas extras, resultados positivos, confirmações
  success: '#10b981',   // Verde esmeralda moderno
  
  // Cor de aviso - alertas não críticos, metas próximas do limite
  warning: '#f59e0b',   // Âmbar dourado vibrante
  
  // Cor de perigo - débitos, erros críticos, exclusões
  danger: '#ef4444',    // Vermelho vibrante e claro
    
  // Cor neutra - textos secundários, bordas, fundos discretos
  neutral: '#6b7280'    // Cinza médio balanceado
};

// ===============================
// CONFIGURAÇÕES DE DIAS ÚTEIS
// ===============================

/**
 * Configuração padrão dos dias da semana considerados úteis
 */
export const DIAS_UTEIS = [1, 2, 3, 4, 5, 6]; // Segunda a Sábado

/**
 * Nomes completos dos dias da semana em português brasileiro
 */
export const DIAS_SEMANA = [
  'Domingo',    // índice 0
  'Segunda',    // índice 1  
  'Terça',      // índice 2
  'Quarta',     // índice 3
  'Quinta',     // índice 4
  'Sexta',      // índice 5
  'Sábado'      // índice 6
];

/**
 * Versões abreviadas dos dias da semana
 */
export const DIAS_SEMANA_ABREV = [
  'Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'
];

// ===============================
// CONFIGURAÇÕES DE ARMAZENAMENTO
// ===============================

/**
 * Chaves padronizadas para localStorage
 */
export const STORAGE_KEYS = {
  // Dados principais - registros de entrada/saída
  REGISTROS: 'registrosHorasExtras',
  
  // Configurações do usuário - preferências e personalizações
  CONFIGURACOES: 'configuracoesHorasExtras',
  
  // Escala de trabalho ativa
  ESCALA_TRABALHO: 'escalaTrabalhoSelecionada',
  
  // Configurações de escala personalizada
  ESCALA_PERSONALIZADA: 'escalaPersonalizada'
};

// ===============================
// MENSAGENS E TEXTOS DA INTERFACE
// ===============================

/**
 * Mensagens padronizadas de feedback para o usuário
 */
export const MENSAGENS = {
  /**
   * Mensagens de confirmação - ações irreversíveis
   */
  CONFIRMACAO: {
    ALTERAR_ESCALA: 'Alterar a escala de trabalho irá recalcular todas as métricas. Confirma?',
    EXCLUIR_REGISTRO: 'Tem certeza que deseja excluir este registro? Esta ação não pode ser desfeita.',
    LIMPAR_TODOS: 'ATENÇÃO: Todos os registros serão perdidos permanentemente. Tem certeza absoluta?'
  },
  
  /**
   * Mensagens de alerta - situações que requerem atenção
   */
  ALERTA: {
    LIMITE_DIAS: 'Você já registrou {current} de {max} dias úteis possíveis para este mês.',
    HORARIO_INVALIDO: 'Horários inválidos detectados. Verifique entrada e saída.',
    JORNADA_LONGA: 'Jornada muito longa detectada. Verifique os horários.',
    CAMPOS_OBRIGATORIOS: 'Preencha todos os campos obrigatórios.'
  },

  /**
   * Mensagens de sucesso
   */
  SUCESSO: {
    DADOS_SALVOS: 'Dados salvos com sucesso!',
    ESCALA_ALTERADA: 'Escala de trabalho alterada com sucesso!',
    PDF_GERADO: 'Relatório PDF gerado com sucesso!',
    CSV_EXPORTADO: 'Dados exportados em CSV com sucesso!',
    CSV_IMPORTADO: 'Dados importados com sucesso!'
  }
};

/**
 * Tooltips e textos de ajuda contextuais
 */
export const TOOLTIPS = {
  // Ações principais
  ADICIONAR_DIA: 'Adicionar novo registro de dia trabalhado',
  EXPORTAR_CSV: 'Baixar relatório completo em formato CSV para análise externa',
  IMPORTAR_CSV: 'Carregar registros de um arquivo CSV previamente exportado',
  GERAR_PDF: 'Gerar relatório visual profissional em formato PDF',
  LIMPAR_DADOS: 'Remover todos os registros permanentemente (ação irreversível)',
  
  // Informações contextuais
  LIMITE_DIAS: 'Você já registrou {current} de {max} dias úteis possíveis para este período',
  ESCALA_TRABALHO: 'Selecionar escala de trabalho para ajustar cálculos de horas extras',
  
  // Campos de entrada
  ENTRADA: 'Horário de entrada no trabalho',
  SAIDA: 'Horário de saída do trabalho',
  INTERVALO_INICIO: 'Horário de início do intervalo/almoço',
  INTERVALO_FIM: 'Horário de fim do intervalo/almoço',
  
  // Escala personalizada
  ESCALA_PERSONALIZADA: 'Configure sua própria escala de trabalho',
  DIAS_TRABALHO: 'Selecione os dias da semana que você trabalha',
  HORAS_DIA: 'Quantidade de horas trabalhadas por dia',
  INTERVALO_TEMPO: 'Tempo de intervalo/almoço por dia'
};