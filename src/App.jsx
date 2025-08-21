import { useState, useCallback } from "react";
import { Header } from "./components/Header";
import { Controls } from "./components/Controls";
import { SummaryCard } from "./components/SummaryCard";
import { RegistrosTable } from "./components/RegistrosTable";
import { Dashboard } from "./components/Dashboard";
import { EscalaPersonalizada } from "./components/EscalaPersonalizada";
import { useData } from "./hooks/useData";
import { DataService } from "./services/dataService";
import { DateUtils } from "./utils/dateUtils";
import { MESES } from "./constants/constants";
import "./index.css";

/**
 * Componente principal da aplicação
 *
 * Versão atualizada com suporte a:
 * - Escalas personalizáveis
 * - Turnos noturnos
 * - Intervalos de trabalho
 * - Interface responsiva
 */
function App() {
  const {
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
    obterEscalaPersonalizada,
  } = useData();

  // Estado para controlar modal de escala personalizada
  const [modalEscalaAberto, setModalEscalaAberto] = useState(false);

  /**
   * Abre o configurador de escala personalizada
   */
  const handleAbrirEscalaPersonalizada = useCallback(() => {
    setModalEscalaAberto(true);
  }, []);

  /**
   * Fecha o configurador de escala personalizada
   */
  const handleFecharEscalaPersonalizada = useCallback(() => {
    setModalEscalaAberto(false);
  }, []);

  /**
   * Salva configuração da escala personalizada
   */
  const handleSalvarEscalaPersonalizada = useCallback(
    (novaConfiguracao) => {
      atualizarEscalaPersonalizada(novaConfiguracao);
      setEscalaAtual("escala_personalizada");
    },
    [atualizarEscalaPersonalizada, setEscalaAtual]
  );

  /**
   * Adicionar novo registro
   */
  const handleAdicionarRegistro = useCallback(() => {
    DataService.adicionarRegistro(
      registros,
      setRegistros,
      resumo,
      mesAtual,
      anoAtual,
      escalaAtual
    );
  }, [registros, setRegistros, resumo, mesAtual, anoAtual, escalaAtual]);

  /**
   * Remover registro
   */
  const handleRemoverRegistro = useCallback(
    (id) => {
      DataService.removerRegistro(setRegistros, id);
    },
    [setRegistros]
  );

  /**
   * Atualizar registro
   */
  const handleAtualizarRegistro = useCallback(
    (id, campo, valor) => {
      DataService.atualizarRegistro(setRegistros, id, campo, valor);
    },
    [setRegistros]
  );

  /**
   * Manipular mudanças de horário
   */
  const handleTimeChange = useCallback(
    (id, campo, valor) => {
      DataService.handleTimeChange(registros, setRegistros, id, campo, valor);
    },
    [registros, setRegistros]
  );

  /**
   * Exportar dados CSV
   */
  const handleExportarDados = useCallback(() => {
    DataService.exportarDados(registros, resumo, escalaAtual);
  }, [registros, resumo, escalaAtual]);

  /**
   * Importar dados CSV
   */
  const handleImportarDados = useCallback(
    (event) => {
      DataService.importarDados(setRegistros, event);
    },
    [setRegistros]
  );

  /**
   * Gerar PDF
   */
  const handleGerarPDF = useCallback(() => {
    DataService.gerarPDF(registrosMes, resumo, mesAtual, anoAtual, escalaAtual);
  }, [registrosMes, resumo, mesAtual, anoAtual, escalaAtual]);

  /**
   * Limpar todos os dados
   */
  const handleLimparDados = useCallback(() => {
    DataService.limparDados(setRegistros);
  }, [setRegistros]);

  // Mostrar loading durante carregamento inicial
  if (carregamentoInicial) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Carregando aplicação...</p>
      </div>
    );
  }

  return (
    <div className="App">
      {/* Cabeçalho */}
      <Header />

      {/* Container principal */}
      <main className="main-container">
        {/* Controles */}
        <Controls
          mesAtual={mesAtual}
          setMesAtual={setMesAtual}
          anoAtual={anoAtual}
          setAnoAtual={setAnoAtual}
          escalaAtual={escalaAtual}
          setEscalaAtual={setEscalaAtual}
          onAdicionarRegistro={handleAdicionarRegistro}
          diasTrabalhados={resumo.diasTrabalhados}
          onExportarDados={handleExportarDados}
          onImportarDados={handleImportarDados}
          onLimparDados={handleLimparDados}
          onGerarPDF={handleGerarPDF}
          diasUteis={resumo.diasUteis}
          onAbrirEscalaPersonalizada={handleAbrirEscalaPersonalizada}
        />

        {/* Cards de resumo */}
        <section className="summary-section">
          <div className="summary-grid">
            <SummaryCard
              title="Dias Trabalhados"
              value={`${resumo.diasTrabalhados}/${resumo.diasUteis}`}
              type="neutral"
              icon="calendar"
              subtitle={`${MESES[mesAtual]} ${anoAtual}`}
            />

            <SummaryCard
              title="Horas Trabalhadas"
              value={DateUtils.formatarMinutos(resumo.horasTrabalhadasTotal)}
              type="neutral"
              icon="activity"
              subtitle={`Meta: ${DateUtils.formatarMinutos(
                resumo.horasEsperadas
              )}`}
            />

            <SummaryCard
              title="Horas Extras"
              value={DateUtils.formatarMinutos(resumo.totalExtras)}
              type="positive"
              icon="trend-up"
              subtitle={
                resumo.totalExtras > 0 ? "Saldo positivo" : "Sem extras"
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
              subtitle={`${resumo.percentualCumprido}% da meta`}
            />
          </div>
        </section>

        {/* Tabela de registros */}
        <section className="registros-section">
          <RegistrosTable
            registrosMes={registrosMes}
            onAtualizarRegistro={handleAtualizarRegistro}
            onRemoverRegistro={handleRemoverRegistro}
            onHandleTimeChange={handleTimeChange}
            escalaAtual={escalaAtual}
          />
        </section>

        {/* Dashboard */}
        {registrosMes.length > 0 && (
          <section className="dashboard-section">
            <Dashboard
              dados={registrosMes}
              resumo={resumo}
              mes={mesAtual}
              ano={anoAtual}
              escalaAtual={escalaAtual}
            />
          </section>
        )}

        {/* Modal de escala personalizada */}
        <EscalaPersonalizada
          isOpen={modalEscalaAberto}
          onClose={handleFecharEscalaPersonalizada}
          onSave={handleSalvarEscalaPersonalizada}
          configuracaoAtual={obterEscalaPersonalizada()}
        />
      </main>

      {/* Rodapé com informações */}
      <footer className="app-footer">
        <div className="footer-content">
          <p>
            Sistema de Controle de Horas Extras - Escala atual:{" "}
            <strong>{resumo.escalaInfo?.nome || "Carregando..."}</strong>
          </p>
          {resumo.escalaInfo?.temIntervalo && (
            <p>
              Intervalo configurado: {resumo.escalaInfo.intervaloMinutos}{" "}
              minutos
            </p>
          )}
        </div>
      </footer>
    </div>
  );
}

export default App;
