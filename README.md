# Sistema de Controle de Horas Extras

Um sistema web moderno e completo para controle e análise de jornada de trabalho, com suporte a escalas personalizadas, turnos noturnos e intervalos.

## ✨ Características Principais

- **Dashboard Interativo**: Gráficos responsivos com múltiplos tipos de visualização
- **Escalas de Trabalho**: Suporte a diferentes escalas (CLT, 6x1, 12x36, personalizada)
- **Turnos Noturnos**: Detecção automática e tratamento de jornadas que cruzam dias
- **Intervalos Personalizados**: Configuração de intervalos por escala
- **Tema Claro/Escuro**: Interface adaptável às preferências do usuário
- **Relatórios PDF**: Geração de relatórios detalhados
- **Import/Export CSV**: Backup e transferência de dados
- **Responsivo**: Otimizado para desktop, tablet e mobile

## 🚀 Tecnologias Utilizadas

- **React 18** com Hooks
- **Recharts** para visualizações
- **Lucide React** para ícones
- **jsPDF** para relatórios
- **CSS3** com variáveis para temas
- **LocalStorage** para persistência

## 📁 Estrutura do Projeto

````

## 🛠 Instalação e Execução

### Pré-requisitos

- **Node.js** >= 16.0.0
- **npm** >= 8.0.0 ou **yarn**

### Instalação

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/controle-horas-extras.git

# Entre no diretório
cd controle-horas-extras

# Instale as dependências
npm install

# Execute em modo desenvolvimento
npm start

# Build para produção
npm run build
````

## 🎯 Funcionalidades Detalhadas

### Controles Principais

- **Configuração de Escala**: Seleção entre escalas predefinidas ou personalizada
- **Seleção de Período**: Navegação por mês/ano
- **Adicionar Registros**: Criação de novos dias trabalhados
- **Ações**: Geração de PDF, export/import CSV, limpeza de dados

### Tabela de Registros

- **Campos Principais**: Data, entrada, saída
- **Intervalos**: Suporte a horários de intervalo/almoço (configurável por escala)
- **Cálculos Automáticos**: Horas trabalhadas, extras, débitos
- **Validação**: Detecção de inconsistências em tempo real
- **Indicadores Visuais**: Ícones para turnos noturnos e alertas

### Dashboard Analítico

- **Gráfico de Linha**: Evolução das horas trabalhadas
- **Gráfico de Área**: Visualização de áreas empilhadas
- **Gráfico de Barras**: Comparação de métricas
- **Gráfico de Pizza**: Distribuição de horas extras/débitos
- **Insights Automáticos**: Análises baseadas nos dados

## 📊 Escalas de Trabalho

### Escalas Predefinidas

- **CLT Tradicional**: 8h/dia, seg-sex, 1h intervalo
- **Escala 6x1**: 7h/dia, seg-sáb, 1h intervalo
- **Escala 6x1 Reduzida**: 6h/dia, seg-sex, sem intervalo
- **Escala 12x36**: 12h/dia, dias alternados, 1h intervalo
- **Turno Noturno**: 8h/dia, seg-sex, com adicional noturno

### Escala Personalizada

- **Configuração de dias** da semana
- **Definição de horas** por dia (1-16h)
- **Configuração de intervalos** (0-240min)
- **Nome personalizado** (até 50 caracteres)

```

### Geração de Dados para Gráficos

- Processamento de todos os dias do mês
- Cálculo de métricas por dia (horas, extras, débitos)
- Aplicação da escala configurada
- Detecção de padrões e anomalias

## 📈 Métricas Calculadas

### Resumo Mensal

- **Dias Trabalhados**: Contagem de registros válidos
- **Horas Totais**: Soma de todas as horas trabalhadas
- **Horas Extras**: Tempo acima da jornada configurada
- **Horas em Débito**: Tempo não trabalhado da meta
- **Saldo Final**: Diferença entre extras e débitos
- **Percentual Cumprido**: Meta atingida no período

### Estatísticas Avançadas

- **Média Diária**: Horas por dia trabalhado
- **Maior/Menor Jornada**: Extremos do período
- **Consistência**: Regularidade das jornadas
- **Turnos Noturnos**: Contagem de jornadas noturnas
- **Dias Acima/Abaixo da Meta**: Análise de performance

```

### Características

- **Detecção Automática**: Preferência do sistema operacional
- **Persistência**: Salvo no localStorage
- **Toggle Manual**: Disponível no cabeçalho

## 📱 Responsividade

### Breakpoints

- **Desktop**: > 768px - Layout completo
- **Tablet**: 481px - 768px - Layout adaptado
- **Mobile**: ≤ 480px - Layout compacto
- **Extra Small**: ≤ 360px - Layout mínimo

### Adaptações Mobile

- Gráficos redimensionados
- Controles simplificados
- Tabela com scroll horizontal
- Textos otimizados

## 📄 Relatórios PDF

### Conteúdo dos Relatórios

- **Cabeçalho**: Título, período, escala
- **Configuração da Escala**: Detalhes da jornada
- **Resumo Mensal**: Métricas principais
- **Estatísticas**: Análises avançadas
- **Tabela Detalhada**: Todos os registros
- **Insights**: Observações automáticas
- **Legenda**: Explicação dos campos

### Características Técnicas

- Múltiplas páginas com numeração
- Cabeçalho e rodapé em todas as páginas
- Cores diferenciadas para status
- Tratamento de turnos noturnos
- Informações de geração

````

## 🔄 Import/Export

### Formato CSV de Export

```csv
"Data","Entrada","Saída","Início Intervalo","Fim Intervalo","Horas Trabalhadas","Diferença da Jornada","Status","Turno Noturno"
````

### Validações de Import

- Verificação de formato CSV
- Validação de colunas obrigatórias
- Tratamento de diferentes formatos de data
- Conversão de horários
- Detecção de registros inválidos

## 🧪 Validações e Tratamento de Erros

### Validações de Horários

- Formato de data/hora correto
- Jornadas mínimas e máximas (30min - 16h)
- Intervalos consistentes
- Detecção de sobreposições

### Tratamento de Erros

- Try-catch em operações críticas
- Fallbacks para dados corrompidos
- Logs detalhados para debugging
- Mensagens amigáveis ao usuário

## 🎛 Configurações Avançadas

### Escalas Personalizadas

- Até 7 dias da semana configuráveis
- Jornada de 1-16 horas por dia
- Intervalos de 0-240 minutos
- Nomes personalizados até 50 caracteres

### Validações de Limite

- Máximo de dias úteis por mês
- Verificação de duplicatas
- Consistência entre escalas
- Integridade referencial

## 📈 Insights e Análises

### Algoritmos de Insights

- Análise de cumprimento de metas
- Detecção de padrões temporais
- Cálculo de consistência estatística
- Identificação de anomalias
- Sugestões de otimização

### Métricas de Qualidade

- Coeficiente de variação das jornadas
- Taxa de cumprimento mensal
- Distribuição de extras vs. débitos
- Eficiência por período

## 🔧 Solução de Problemas

### Dados não persistem

- Verifique se o LocalStorage está habilitado no navegador
- Limpe o cache do navegador e recarregue a página

### Erro de cálculo de horas

- Verifique se os horários estão no formato 24h
- Confirme se a escala de trabalho está configurada corretamente

### PDF não gera

- Verifique se há dados registrados no período selecionado
- Teste em um navegador atualizado
- Desabilite bloqueadores de pop-up temporariamente

### Problemas de importação CSV

- Verifique se o arquivo CSV está no formato correto
- Certifique-se de que as colunas obrigatórias estão presentes
- Teste com um arquivo de exemplo exportado pelo próprio sistema

## 📋 Dependências Principais

```json
{
  "react": "^18.0.0",
  "recharts": "^2.8.0",
  "lucide-react": "^0.263.1",
  "jspdf": "^2.5.1"
}
```

## 📸 Como Usar

### 1. Configuração Inicial

1. Selecione sua escala de trabalho no painel de controles
2. Escolha o mês/ano que deseja controlar
3. Configure escala personalizada se necessário

### 2. Registro Diário

1. Clique em "Adicionar Dia Trabalhado"
2. Preencha horários de entrada e saída
3. Adicione intervalos se aplicável
4. Sistema calcula automaticamente horas e extras

### 3. Análise e Relatórios

1. Visualize métricas no dashboard
2. Analise gráficos de performance
3. Gere relatórios PDF quando necessário
4. Exporte dados CSV para backup
