# Sistema de Controle de Horas Extras

Um sistema web moderno e completo para controle e análise de jornada de trabalho, com suporte a escalas personalizadas, turnos noturnos e intervalos. **Disponível como PWA (Progressive Web App)** para uso offline.

## ✨ Características Principais

- **📱 Progressive Web App (PWA)**: Funciona offline e pode ser instalado no dispositivo
- **📊 Dashboard Interativo**: Gráficos responsivos com múltiplos tipos de visualização
- **⏰ Escalas de Trabalho**: Suporte a diferentes escalas (CLT, 6x1, 12x36, personalizada)
- **🌙 Turnos Noturnos**: Detecção automática e tratamento de jornadas que cruzam dias
- **⏱️ Intervalos Personalizados**: Configuração de intervalos por escala
- **🎨 Tema Claro/Escuro**: Interface adaptável às preferências do usuário
- **📄 Relatórios PDF**: Geração de relatórios detalhados
- **💾 Import/Export CSV**: Backup e transferência de dados
- **📱 Responsivo**: Otimizado para desktop, tablet e mobile

## 🚀 Tecnologias Utilizadas

- **React 18** com Hooks
- **PWA** com Service Worker e Web App Manifest
- **Recharts** para visualizações
- **Lucide React** para ícones
- **jsPDF** para relatórios
- **CSS3** com variáveis para temas
- **LocalStorage** para persistência

## 📱 Progressive Web App (PWA)

### Funcionalidades PWA

- **🔄 Funcionamento Offline**: Acesse seus dados mesmo sem internet
- **📲 Instalação**: Adicione o app à tela inicial do seu dispositivo
- **⚡ Cache Inteligente**: Carregamento rápido após primeira visita
- **🔔 Notificações**: Alertas de atualizações disponíveis
- **🎯 App Nativo**: Experiência similar a aplicativos nativos

### Como Instalar o PWA

#### 📱 Mobile (Android/iOS)

1. Abra o site no navegador
2. Procure por "Adicionar à tela inicial" no menu
3. Confirme a instalação
4. Use o ícone criado na tela inicial

#### 💻 Desktop (Chrome/Edge)

1. Procure pelo ícone de instalação na barra de endereços
2. Clique em "Instalar"
3. O app será adicionado ao menu iniciar/aplicativos

### Recursos Offline

- ✅ Visualização de dados já carregados
- ✅ Adição de novos registros
- ✅ Edição de registros existentes
- ✅ Geração de relatórios PDF
- ✅ Calculadora de horas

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

# Preview da build (opcional)
npx serve -s build
```

### Deploy

O projeto está pronto para deploy em:

- **Netlify** ✅ (testado)

## 🎯 Funcionalidades Detalhadas

### Controles Principais

- **🔧 Configuração de Escala**: Seleção entre escalas predefinidas ou personalizada
- **📅 Seleção de Período**: Navegação por mês/ano
- **➕ Adicionar Registros**: Criação de novos dias trabalhados
- **🎬 Ações**: Geração de PDF, export/import CSV, limpeza de dados

### Tabela de Registros

- **📝 Campos Principais**: Data, entrada, saída
- **⏰ Intervalos**: Suporte a horários de intervalo/almoço (configurável por escala)
- **🧮 Cálculos Automáticos**: Horas trabalhadas, extras, débitos
- **✅ Validação**: Detecção de inconsistências em tempo real
- **🚨 Indicadores Visuais**: Ícones para turnos noturnos e alertas

### Dashboard Analítico

- **📈 Gráfico de Linha**: Evolução das horas trabalhadas
- **📊 Gráfico de Área**: Visualização de áreas empilhadas
- **📊 Gráfico de Barras**: Comparação de métricas
- **🥧 Gráfico de Pizza**: Distribuição de horas extras/débitos
- **🧠 Insights Automáticos**: Análises baseadas nos dados

## 📊 Escalas de Trabalho

### Escalas Predefinidas

- **CLT Tradicional**: 8h/dia, seg-sex, 1h intervalo
- **Escala 6x1**: 7h/dia, seg-sáb, 1h intervalo
- **Escala 12x36**: 12h/dia, dias alternados, 1h intervalo
- **Turno Noturno**: 8h/dia, seg-sex,

### Escala Personalizada

- **📅 Configuração de dias** da semana
- **⏰ Definição de horas** por dia (1-16h)
- **☕ Configuração de intervalos** (0-240min)
- **📝 Nome personalizado** (até 50 caracteres)

## 📈 Métricas Calculadas

### Resumo Mensal

- **📊 Dias Trabalhados**: Contagem de registros válidos
- **⏰ Horas Totais**: Soma de todas as horas trabalhadas
- **➕ Horas Extras**: Tempo acima da jornada configurada
- **➖ Horas em Débito**: Tempo não trabalhado da meta
- **💰 Saldo Final**: Diferença entre extras e débitos
- **📊 Percentual Cumprido**: Meta atingida no período

### Estatísticas Avançadas

- **📊 Média Diária**: Horas por dia trabalhado
- **📈 Maior/Menor Jornada**: Extremos do período
- **🎯 Consistência**: Regularidade das jornadas
- **🌙 Turnos Noturnos**: Contagem de jornadas noturnas
- **📊 Dias Acima/Abaixo da Meta**: Análise de performance

## 🎨 Suporte a Temas

### Características

- **🌞 Modo Claro**: Interface clara e limpa
- **🌙 Modo Escuro**: Reduz cansaço visual
- **💾 Persistência**: Salvo no localStorage

## 📱 Responsividade

### Breakpoints

- **🖥️ Desktop**: > 768px - Layout completo
- **📱 Tablet**: 481px - 768px - Layout adaptado
- **📱 Mobile**: ≤ 480px - Layout compacto
- **📱 Extra Small**: ≤ 360px - Layout mínimo

### Adaptações Mobile

- Gráficos redimensionados
- Controles simplificados
- Tabela com scroll horizontal
- Textos otimizados

## 📄 Relatórios PDF

### Conteúdo dos Relatórios

- **📋 Cabeçalho**: Título, período, escala
- **⚙️ Configuração da Escala**: Detalhes da jornada
- **📊 Resumo Mensal**: Métricas principais
- **📈 Estatísticas**: Análises avançadas
- **📝 Tabela Detalhada**: Todos os registros
- **🧠 Insights**: Observações automáticas
- **ℹ️ Legenda**: Explicação dos campos

## 🔄 Import/Export

### Formato CSV de Export

```csv
"Data","Entrada","Saída","Início Intervalo","Fim Intervalo","Horas Trabalhadas","Diferença da Jornada","Status","Turno Noturno"
```

### Validações de Import

- ✅ Verificação de formato CSV
- ✅ Validação de colunas obrigatórias
- ✅ Tratamento de diferentes formatos de data
- ✅ Conversão de horários
- ✅ Detecção de registros inválidos

## 🛡️ Validações e Segurança

### Validações de Horários

- ✅ Formato de data/hora correto
- ✅ Jornadas mínimas e máximas (30min - 16h)
- ✅ Intervalos consistentes
- ✅ Detecção de sobreposições

### Tratamento de Erros

- 🛡️ Try-catch em operações críticas
- 🔄 Fallbacks para dados corrompidos
- 📝 Logs detalhados para debugging
- 😊 Mensagens amigáveis ao usuário

## 🔧 Solução de Problemas

### PWA não instala

- Verifique se está acessando via HTTPS
- Confirme se o manifest.json está acessível
- Teste em um navegador compatível (Chrome, Edge, Safari)
- Limpe o cache e recarregue a página

### Dados não persistem

- Verifique se o LocalStorage está habilitado no navegador
- Limpe o cache do navegador e recarregue a página

### Erro de cálculo de horas

- Verifique se os horários estão no formato 24h
- Confirme se a escala de trabalho está configurada corretamente

### Problemas offline

- Aguarde o primeiro carregamento completo
- Verifique se o Service Worker foi registrado
- Teste a conectividade em DevTools > Application > Service Workers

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

### 4. Usando como PWA

1. Instale o app no seu dispositivo
2. Use offline quando necessário

---
