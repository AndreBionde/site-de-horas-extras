import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  CalendarDays,
  LayoutDashboard,
  Settings2,
} from "lucide-react";
import { Controls } from "./components/Controls";
import { Dashboard } from "./components/Dashboard";
import { EscalaPersonalizada } from "./components/EscalaPersonalizada";
import { Header } from "./components/Header";
import { LoginScreen } from "./components/LoginScreen";
import { RegistrosTable } from "./components/RegistrosTable";
import { SummaryCard } from "./components/SummaryCard";
import { useAuth } from "./hooks/useAuth";
import { useData } from "./hooks/useData";
import { DataService } from "./services/dataService";
import { DateUtils } from "./utils/dateUtils";
import "./index.css";

const MENU_SECTIONS = [
  {
    id: "visao-geral",
    label: "Visao geral",
    helper: "Resumo rapido",
    icon: LayoutDashboard,
  },
  {
    id: "registros",
    label: "Registros",
    helper: "Lancamentos do periodo",
    icon: CalendarDays,
  },
  {
    id: "analises",
    label: "Analises",
    helper: "Graficos e tendencias",
    icon: BarChart3,
  },
  {
    id: "ajustes",
    label: "Ajustes",
    helper: "Conta e jornada",
    icon: Settings2,
  },
];

function App() {
  const [modalEscalaAberto, setModalEscalaAberto] = useState(false);
  const [abaAtiva, setAbaAtiva] = useState("visao-geral");
  const contentStageRef = useRef(null);
  const {
    user,
    carregandoAuth,
    erroAuth,
    loginComGoogle,
    logout,
    firebaseConfigurado,
  } = useAuth();

  const {
    mesAtual,
    setMesAtual,
    anoAtual,
    setAnoAtual,
    escalaAtual,
    setEscalaAtual,
    registros,
    registrosMes,
    resumo,
    tema,
    setTema,
    carregamentoInicial,
    erroSincronizacao,
    detalheErroSincronizacao,
    regrasFirestoreSugeridas,
    atualizarEscalaPersonalizada,
    obterEscalaPersonalizada,
    adicionarRegistro,
    removerRegistro,
    atualizarRegistro,
    atualizarHorarioRegistro,
    substituirRegistros,
    limparDados,
    escalaPersonalizada,
  } = useData(user);

  const carregandoPagina = carregandoAuth || (Boolean(user) && carregamentoInicial);

  const handleToggleTheme = useCallback(() => {
    setTema(tema === "dark" ? "light" : "dark");
  }, [setTema, tema]);

  const handleAbrirEscalaPersonalizada = useCallback(() => {
    setModalEscalaAberto(true);
  }, []);

  const handleFecharEscalaPersonalizada = useCallback(() => {
    setModalEscalaAberto(false);
  }, []);

  const handleSalvarEscalaPersonalizada = useCallback(
    async (novaConfiguracao) => {
      await atualizarEscalaPersonalizada(novaConfiguracao);
      setModalEscalaAberto(false);
    },
    [atualizarEscalaPersonalizada]
  );

  const handleEscalaChange = useCallback(
    async (novaEscala) => {
      await setEscalaAtual(novaEscala);
    },
    [setEscalaAtual]
  );

  const handleExportarDados = useCallback(() => {
    DataService.exportarDados(registros, resumo, escalaAtual, escalaPersonalizada);
  }, [registros, resumo, escalaAtual, escalaPersonalizada]);

  const handleImportarDados = useCallback(
    async (event) => {
      const registrosImportados = await DataService.importarDados(event);
      if (registrosImportados) {
        await substituirRegistros(registrosImportados);
      }
    },
    [substituirRegistros]
  );

  const handleGerarPDF = useCallback(() => {
    DataService.gerarPDF(
      registrosMes,
      resumo,
      mesAtual,
      anoAtual,
      escalaAtual,
      escalaPersonalizada
    );
  }, [registrosMes, resumo, mesAtual, anoAtual, escalaAtual, escalaPersonalizada]);

  const escalaAtualCallback = useMemo(
    () => handleEscalaChange,
    [handleEscalaChange]
  );

  const menuSections = useMemo(
    () =>
      MENU_SECTIONS.map((item) => ({
        ...item,
        ativo: item.id === abaAtiva,
      })),
    [abaAtiva]
  );

  const analiseDisponivel = registrosMes.length > 0;

  useEffect(() => {
    if (!contentStageRef.current) return;

    contentStageRef.current.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, [abaAtiva]);

  if (carregandoPagina) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Carregando seu painel...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <LoginScreen
        onLogin={loginComGoogle}
        loading={carregandoAuth}
        error={erroAuth}
        firebaseConfigurado={firebaseConfigurado}
      />
    );
  }

  return (
    <div className="App app-shell">
      <aside className="app-sidebar">
        <div className="sidebar-panel">
          <div className="sidebar-brand">
            <span className="sidebar-kicker">Navegacao</span>
            <h2>Seu painel</h2>
            <p>Escolha a area que deseja consultar sem precisar percorrer uma pagina longa.</p>
          </div>

          <nav className="sidebar-nav" aria-label="Menu principal">
            {menuSections.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  className={`sidebar-nav-item ${item.ativo ? "active" : ""}`}
                  onClick={() => setAbaAtiva(item.id)}
                >
                  <span className="sidebar-nav-icon">
                    <Icon size={18} />
                  </span>
                  <span className="sidebar-nav-copy">
                    <strong>{item.label}</strong>
                    <small>{item.helper}</small>
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="sidebar-status-card">
            <span className="sidebar-status-label">Status do periodo</span>
            <strong>{DateUtils.formatarMinutos(resumo.saldoFinal)}</strong>
            <p>
              {resumo.diasRegistrados} dia(s) registrados e {resumo.percentualCumprido}% da
              meta concluida.
            </p>
          </div>
        </div>
      </aside>

      <div className="app-content">
        <Header
          theme={tema}
          onToggleTheme={handleToggleTheme}
          user={user}
          onLogout={logout}
        />

        <main ref={contentStageRef} className="main-container content-stage">
          {erroSincronizacao && (
            <section className="sync-alert-card" aria-live="polite">
              <div className="sync-alert-copy">
                <span className="sync-alert-chip">
                  <AlertTriangle size={16} />
                  Ajuste necessario
                </span>
                <h2>Seus dados ainda nao puderam ser sincronizados</h2>
                <p>{erroSincronizacao}</p>
                <p>{detalheErroSincronizacao}</p>
              </div>

              <div className="sync-alert-rules">
                <span className="sync-alert-label">Regras sugeridas para o Firestore</span>
                <pre>{regrasFirestoreSugeridas}</pre>
              </div>
            </section>
          )}

          <Controls
            mesAtual={mesAtual}
            setMesAtual={setMesAtual}
            anoAtual={anoAtual}
            setAnoAtual={setAnoAtual}
            escalaAtual={escalaAtual}
            setEscalaAtual={escalaAtualCallback}
            onAdicionarRegistro={adicionarRegistro}
            diasRegistrados={resumo.diasRegistrados}
            diasTrabalhados={resumo.diasTrabalhados}
            onExportarDados={handleExportarDados}
            onImportarDados={handleImportarDados}
            onLimparDados={limparDados}
            onGerarPDF={handleGerarPDF}
            diasUteis={resumo.diasUteis}
            onAbrirEscalaPersonalizada={handleAbrirEscalaPersonalizada}
            escalaPersonalizada={escalaPersonalizada}
          />

          {abaAtiva === "visao-geral" && (
            <section className="page-panel page-panel-enter summary-section">
              <div className="section-intro">
                <span className="section-kicker">Resumo do periodo</span>
                <h2 className="section-title">Acompanhe sua jornada em um relance</h2>
                <p className="section-description">
                  Veja rapidamente o que ja foi registrado, o que falta preencher e como
                  esta o saldo do mes.
                </p>
              </div>

              <div className="summary-grid">
                <SummaryCard
                  title="Dias Registrados"
                  value={`${resumo.diasRegistrados}/${resumo.diasUteis}`}
                  type="neutral"
                  icon="calendar"
                  subtitle={`${resumo.diasTrabalhados} com jornada preenchida`}
                />

                <SummaryCard
                  title="Horas Trabalhadas"
                  value={DateUtils.formatarMinutos(resumo.horasTrabalhadasTotal)}
                  type="neutral"
                  icon="activity"
                  subtitle={`Meta: ${DateUtils.formatarMinutos(resumo.horasEsperadas)}`}
                />

                <SummaryCard
                  title="Horas Extras"
                  value={DateUtils.formatarMinutos(resumo.totalExtras)}
                  type="positive"
                  icon="trend-up"
                  subtitle={
                    resumo.totalExtras > 0
                      ? "Acima da jornada prevista"
                      : "Sem extras no periodo"
                  }
                />

                <SummaryCard
                  title="Saldo Final"
                  value={DateUtils.formatarMinutos(resumo.saldoFinal)}
                  type={
                    resumo.saldoFinal > 0
                      ? "positive"
                      : resumo.saldoFinal < 0
                      ? "negative"
                      : "neutral"
                  }
                  icon={
                    resumo.saldoFinal > 0
                      ? "trend-up"
                      : resumo.saldoFinal < 0
                      ? "trend-down"
                      : "activity"
                  }
                  subtitle={`${resumo.percentualCumprido}% da meta no periodo`}
                />
              </div>

              <section className="overview-support-grid">
                <article className="overview-support-card">
                  <span className="section-kicker">Ritmo atual</span>
                  <h3>
                    {resumo.pendenciasDeRegistro > 0
                      ? `${resumo.pendenciasDeRegistro} dia(s) ainda aguardam horarios completos`
                      : "Seu periodo esta com todos os dias preenchidos"}
                  </h3>
                  <p>
                    Use a area de registros para revisar entradas, saidas e intervalos sempre
                    que precisar.
                  </p>
                </article>

                <article className="overview-support-card">
                  <span className="section-kicker">Escala em uso</span>
                  <h3>{resumo.escalaInfo?.nome || "Carregando..."}</h3>
                  <p>
                    Jornada diaria de {(resumo.escalaInfo?.horasPorDia || 0) / 60}h e{" "}
                    {resumo.escalaInfo?.horasSemana || 0}h por semana.
                  </p>
                </article>
              </section>
            </section>
          )}

          {abaAtiva === "registros" && (
            <section className="page-panel page-panel-enter registros-section">
              <div className="section-intro">
                <span className="section-kicker">Lancamentos</span>
                <h2 className="section-title">Preencha e revise seu periodo</h2>
                <p className="section-description">
                  Ajuste datas, horarios e intervalos com foco no periodo selecionado.
                </p>
              </div>

              <RegistrosTable
                registrosMes={registrosMes}
                onAtualizarRegistro={atualizarRegistro}
                onRemoverRegistro={removerRegistro}
                onHandleTimeChange={atualizarHorarioRegistro}
                escalaAtual={escalaAtual}
                escalaPersonalizada={escalaPersonalizada}
              />
            </section>
          )}

          {abaAtiva === "analises" && (
            <section className="page-panel page-panel-enter dashboard-section">
              <div className="section-intro">
                <span className="section-kicker">Analises</span>
                <h2 className="section-title">Entenda a evolucao do seu periodo</h2>
                <p className="section-description">
                  Compare tendencia, carga horaria e saldo com graficos mais faceis de ler.
                </p>
              </div>

              {analiseDisponivel ? (
                <Dashboard
                  dados={registrosMes}
                  resumo={resumo}
                  mes={mesAtual}
                  ano={anoAtual}
                  escalaAtual={escalaAtual}
                  escalaPersonalizada={escalaPersonalizada}
                />
              ) : (
                <div className="table-container">
                  <div className="empty-state">
                    <BarChart3 size={48} className="empty-state-icon" />
                    <h3>As analises aparecem assim que houver registros</h3>
                    <p>Adicione ao menos um dia no periodo para liberar os graficos.</p>
                  </div>
                </div>
              )}
            </section>
          )}

          {abaAtiva === "ajustes" && (
            <section className="page-panel page-panel-enter settings-section">
              <div className="section-intro">
                <span className="section-kicker">Ajustes</span>
                <h2 className="section-title">Preferencias da sua conta</h2>
                <p className="section-description">
                  Consulte o perfil conectado, a escala ativa e o resumo do periodo atual.
                </p>
              </div>

              <div className="settings-grid">
                <article className="settings-card">
                  <span className="section-kicker">Conta conectada</span>
                  <h3>{user.displayName || "Usuario autenticado"}</h3>
                  <p>{user.email}</p>
                </article>

                <article className="settings-card">
                  <span className="section-kicker">Escala ativa</span>
                  <h3>{resumo.escalaInfo?.nome || "Carregando..."}</h3>
                  <p>
                    {resumo.diasRegistrados} registro(s) no periodo atual e{" "}
                    {resumo.diasTrabalhados} com jornada preenchida.
                  </p>
                </article>

                <article className="settings-card">
                  <span className="section-kicker">Intervalo configurado</span>
                  <h3>
                    {resumo.escalaInfo?.temIntervalo
                      ? `${resumo.escalaInfo.intervaloMinutos} minutos`
                      : "Sem intervalo padrao"}
                  </h3>
                  <p>Voce pode ajustar isso pela configuracao da jornada sempre que quiser.</p>
                </article>
              </div>
            </section>
          )}

          <EscalaPersonalizada
            isOpen={modalEscalaAberto}
            onClose={handleFecharEscalaPersonalizada}
            onSave={handleSalvarEscalaPersonalizada}
            configuracaoAtual={obterEscalaPersonalizada()}
          />
        </main>

        <footer className="app-footer">
          <div className="footer-content">
            <p>
              Escala atual: <strong>{resumo.escalaInfo?.nome || "Carregando..."}</strong>
            </p>
            <p>
              Conta ativa: <strong>{user.email}</strong>
            </p>
            <p>
              {resumo.diasRegistrados} registro(s) neste periodo, sendo{" "}
              {resumo.diasTrabalhados} com jornada completa.
            </p>
            {resumo.escalaInfo?.temIntervalo && (
              <p>Intervalo configurado: {resumo.escalaInfo.intervaloMinutos} minutos</p>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
