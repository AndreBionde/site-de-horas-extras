# ⏱️ Controle de Horas Extras

Aplicação web para controle e análise de jornada de trabalho: registre entradas, saídas e intervalos, acompanhe horas extras/débitos em tempo real e visualize tudo em um dashboard interativo. Cada usuário entra com sua conta Google e seus dados ficam salvos com segurança na nuvem, sincronizados entre dispositivos.

**🔗 Demo:** [horas-extras-app.netlify.app](https://horas-extras-app.netlify.app/)

![React](https://img.shields.io/badge/React-18.2-61DAFB?logo=react&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth%20%2B%20Firestore-FFCA28?logo=firebase&logoColor=white)
![Netlify](https://img.shields.io/badge/Deploy-Netlify-00C7B7?logo=netlify&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-installable-5A0FC8?logo=pwa&logoColor=white)

<!-- Sugestão: salve capturas de tela do app em docs/screenshots/ e referencie aqui, por exemplo: -->
<!-- ![Tela de login](docs/screenshots/login.png) -->
<!-- ![Dashboard](docs/screenshots/dashboard.png) -->

## ✨ Principais Recursos

- **🔐 Login com Google (Firebase Auth)**: acesso pessoal e protegido, sem senhas para gerenciar
- **☁️ Dados na nuvem (Firestore)**: registros e preferências sincronizados por conta, em tempo real, entre qualquer dispositivo
- **📊 Dashboard interativo**: gráficos de linha, área, barras e pizza (Recharts) para acompanhar a evolução do período
- **⏰ Múltiplas escalas de trabalho**: 5x2 (8h), 6x1 (7h), 5x2 (6h), 12x36 (plantão), noturna e escala 100% personalizada
- **🌙 Turnos noturnos**: detecção automática de jornadas que cruzam a virada do dia
- **☕ Intervalos configuráveis**: por escala ou por registro individual
- **📄 Relatórios em PDF**: geração de relatório completo do período (jsPDF)
- **💾 Import/Export em CSV**: backup e migração de dados
- **🎨 Tema claro/escuro**: com persistência por conta
- **📱 Responsivo e instalável**: interface adaptada a desktop, tablet e mobile, com manifest PWA para instalação na tela inicial

## 🚀 Tecnologias

- **React 18** (hooks, sem Redux — estado local + hooks customizados)
- **Firebase Authentication** (login com Google) e **Cloud Firestore** (persistência por usuário)
- **Recharts** para visualizações de dados
- **Lucide React** para ícones
- **jsPDF** para geração de relatórios
- **CSS3** com variáveis de tema
- **React Scripts (CRA)** como toolchain de build

## 🏗️ Arquitetura

- `src/services/firebase.js` inicializa o Firebase a partir de variáveis de ambiente. Se alguma variável estiver faltando, o app roda em modo "não configurado" e mostra as chaves pendentes na tela de login em vez de quebrar.
- `src/hooks/useAuth.js` cuida do login/logout com Google (popup em telas maiores, redirect em mobile) e traduz erros comuns do Firebase Auth para mensagens legíveis.
- `src/hooks/useData.js` e `src/services/firebaseDataService.js` sincronizam registros e configurações em tempo real via `onSnapshot`, com escrita otimista (reverte a UI se a gravação falhar) e mensagens de erro específicas para falta de permissão no Firestore.
- Toda a lógica de cálculo de jornada (horas extras, débitos, turno noturno, dias úteis por escala) fica isolada em `src/utils/dateUtils.js`, testada por `src/utils/dateUtils.test.js`.

> Nota: o app é online por padrão — sem uma conta Google autenticada e o Firebase configurado, não há persistência de dados. O manifest PWA permite instalar o app na tela inicial, mas o acesso aos dados depende de conexão com o Firebase.

## 🛠 Instalação e Execução

### Pré-requisitos

- **Node.js** >= 16.0.0
- **npm** >= 8.0.0
- Um projeto **Firebase** (gratuito) — veja a seção [Configuração do Firebase](#-configuração-do-firebase-variáveis-de-ambiente)

### Passo a passo

```bash
# Clone o repositório
git clone https://github.com/AndreBionde/horas-extras-app.git

# Entre no diretório
cd horas-extras-app

# Instale as dependências
npm install

# Configure as variáveis de ambiente (veja seção abaixo)
cp .env.example .env

# Execute em modo desenvolvimento
npm start

# Rode os testes
npm test

# Build para produção
npm run build
```

## 🔑 Configuração do Firebase (variáveis de ambiente)

O app não funciona sem essas variáveis — sem elas, a tela de login mostra o aviso "serviço de acesso ainda não foi configurado". Siga os passos abaixo:

### 1. Crie um projeto no Firebase

1. Acesse o [Firebase Console](https://console.firebase.google.com/)
2. Clique em **Adicionar projeto** e siga o assistente (pode desativar o Google Analytics, não é necessário)

### 2. Ative o login com Google

1. No menu lateral, vá em **Build > Authentication**
2. Aba **Sign-in method** → habilite o provedor **Google**
3. Em **Configurações > Domínios autorizados**, adicione o domínio onde o app vai rodar (`localhost` já vem por padrão; adicione também o domínio do Netlify, ex: `horas-extras-app.netlify.app`)

### 3. Crie o banco Firestore

1. No menu lateral, vá em **Build > Firestore Database** → **Criar banco de dados**
2. Escolha o modo **produção** e a região mais próxima
3. Em **Regras**, publique estas regras (cada usuário só acessa os próprios dados — o app já sugere essas regras na tela caso detecte erro de permissão):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### 4. Copie as chaves do app web

1. Em **Configurações do projeto** (ícone de engrenagem) → **Geral**
2. Em "Seus apps", clique em **Adicionar app > Web** (`</>`) e registre o app
3. Copie os valores do objeto `firebaseConfig` gerado

### 5. Preencha o `.env`

Crie um arquivo `.env` na raiz do projeto (use `.env.example` como base) com:

```bash
REACT_APP_FIREBASE_API_KEY=
REACT_APP_FIREBASE_AUTH_DOMAIN=
REACT_APP_FIREBASE_PROJECT_ID=
REACT_APP_FIREBASE_STORAGE_BUCKET=
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=
REACT_APP_FIREBASE_APP_ID=
```

Reinicie `npm start` após criar/editar o `.env` (variáveis `REACT_APP_*` só são lidas na inicialização do build).

### 6. Configure o mesmo `.env` no Netlify (para o deploy)

1. No painel do Netlify: **Site configuration > Environment variables**
2. Adicione as mesmas 6 chaves acima com os valores do seu projeto Firebase
3. Dispare um novo deploy (**Trigger deploy > Clear cache and deploy site**) para que o build pegue as variáveis

> ⚠️ Nunca commite o `.env` com valores reais — ele já está no `.gitignore`. As chaves do Firebase Web não são "secretas" no sentido tradicional (ficam visíveis no bundle do client), mas o controle de acesso real é feito pelas regras do Firestore, então mantenha-as publicadas e restritas por `uid`.

## 📊 Escalas de Trabalho Suportadas

| Escala | Jornada | Dias | Intervalo |
|---|---|---|---|
| 5x2 - 8h/dia | 8h/dia | Seg a Sex | 1h |
| 6x1 - 7h/dia | 7h/dia | Seg a Sáb | 1h |
| 5x2 - 6h/dia | 6h/dia | Seg a Sex | Sem intervalo |
| 12x36 - Plantão | 12h | Dias alternados | 1h |
| Noturno - 8h | 8h/dia (com virada de dia) | Seg a Sex | 1h |
| Personalizada | 1–16h/dia configurável | Dias configuráveis | 0–240min configurável |

## 📄 Relatórios e Import/Export

- **PDF**: cabeçalho, escala configurada, resumo do mês, estatísticas, tabela detalhada e insights automáticos
- **CSV**: exporta todos os registros com data, horários, horas trabalhadas, diferença da jornada e status; importação valida colunas obrigatórias (Data, Entrada, Saída) e formatos de data

## 🧪 Testes

```bash
npm test
```

Cobrem as regras de cálculo de jornada em `src/utils/dateUtils.js` (turno noturno, validação de horários) e utilitários de CSV.

## 📦 Estrutura do Projeto

```
src/
├── components/     # Telas e componentes de UI (Dashboard, Login, Tabela de registros, etc.)
├── hooks/          # useAuth (Firebase Auth) e useData (estado + sincronização Firestore)
├── services/       # firebase.js (init), firebaseDataService.js (CRUD Firestore), dataService.js (PDF/CSV)
├── utils/          # Cálculo de horas, datas e CSV, com testes
└── constants/       # Escalas, mensagens e configurações centralizadas
```

## 🚢 Deploy

Publicado no **Netlify** com build `npm run build` e diretório de publicação `build`. Lembre de configurar as variáveis de ambiente do Firebase no painel do Netlify (veja seção acima) antes do primeiro deploy.

---

Desenvolvido por [André Bionde](https://github.com/AndreBionde).
