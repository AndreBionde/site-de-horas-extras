import React from "react";
import {
  Download,
  FileText,
  Plus,
  Settings,
  Sliders,
  Trash2,
  Upload,
} from "lucide-react";
import {
  ESCALAS_TRABALHO,
  MESES,
  MENSAGENS,
  TOOLTIPS,
} from "../constants/constants";
import { DateUtils } from "../utils/dateUtils";

export const Controls = ({
  mesAtual,
  setMesAtual,
  anoAtual,
  setAnoAtual,
  escalaAtual,
  setEscalaAtual,
  onAdicionarRegistro,
  diasRegistrados,
  diasTrabalhados,
  onExportarDados,
  onImportarDados,
  onLimparDados,
  onGerarPDF,
  diasUteis,
  onAbrirEscalaPersonalizada,
  escalaPersonalizada,
}) => {
  const anos = React.useMemo(() => {
    const anoAtualSistema = new Date().getFullYear();
    return Array.from({ length: 10 }, (_, indice) => anoAtualSistema - 2 + indice);
  }, []);

  const podeAdicionarDia = React.useMemo(
    () => diasRegistrados < diasUteis,
    [diasRegistrados, diasUteis]
  );

  const escalaInfo = React.useMemo(() => {
    if (escalaAtual === "escala_personalizada") {
      return DateUtils.obterEscalaInfo(escalaAtual, escalaPersonalizada);
    }

    return ESCALAS_TRABALHO.find((escala) => escala.id === escalaAtual) || ESCALAS_TRABALHO[0];
  }, [escalaAtual, escalaPersonalizada]);

  const handleMesChange = React.useCallback(
    (event) => setMesAtual(Number(event.target.value)),
    [setMesAtual]
  );

  const handleAnoChange = React.useCallback(
    (event) => setAnoAtual(Number(event.target.value)),
    [setAnoAtual]
  );

  const handleEscalaChange = React.useCallback(
    (event) => {
      const novaEscala = event.target.value;

      if (novaEscala === "escala_personalizada" && onAbrirEscalaPersonalizada) {
        onAbrirEscalaPersonalizada();
        return;
      }

      if (window.confirm(MENSAGENS.CONFIRMACAO.ALTERAR_ESCALA)) {
        setEscalaAtual(novaEscala);
      }
    },
    [setEscalaAtual, onAbrirEscalaPersonalizada]
  );

  const handleAdicionarClick = React.useCallback(() => {
    if (!podeAdicionarDia) {
      alert(
        MENSAGENS.ALERTA.LIMITE_DIAS.replace(
          "{current}",
          diasRegistrados
        ).replace("{max}", diasUteis)
      );
      return;
    }

    onAdicionarRegistro();
  }, [podeAdicionarDia, onAdicionarRegistro, diasRegistrados, diasUteis]);

  const handleImportarClick = React.useCallback(() => {
    const input = document.getElementById("import-input");
    if (input) input.click();
  }, []);

  const handleConfigurarEscala = React.useCallback(() => {
    if (onAbrirEscalaPersonalizada) {
      onAbrirEscalaPersonalizada();
    }
  }, [onAbrirEscalaPersonalizada]);

  const textoAdicionar = podeAdicionarDia
    ? "Adicionar registro"
    : `Limite (${diasRegistrados}/${diasUteis})`;

  const tooltipAdicionar = !podeAdicionarDia
    ? TOOLTIPS.LIMITE_DIAS?.replace("{current}", diasRegistrados)?.replace(
        "{max}",
        diasUteis
      ) || "Limite atingido"
    : TOOLTIPS.ADICIONAR_DIA || "Adicionar novo registro";

  return (
    <div className="controls-card">
      <div className="controls-content">
        <div className="controls-wrapper">
          <div className="controls-config">
            <label className="controls-label">
              <Settings size={20} aria-hidden="true" />
              Jornada de referencia
            </label>

            <div className="controls-scale-selector">
              <div className="scale-selector-wrapper">
                <select
                  value={escalaAtual}
                  onChange={handleEscalaChange}
                  className="select select-scale"
                  title={TOOLTIPS.ESCALA_TRABALHO || "Selecione a escala de trabalho"}
                  aria-label="Escala de trabalho"
                >
                  {ESCALAS_TRABALHO.map((escala) => (
                    <option key={escala.id} value={escala.id}>
                      {escala.nome}
                    </option>
                  ))}
                </select>

                {escalaAtual === "escala_personalizada" &&
                  onAbrirEscalaPersonalizada && (
                    <button
                      onClick={handleConfigurarEscala}
                      className="btn-config-escala"
                      title="Configurar escala personalizada"
                      aria-label="Configurar escala personalizada"
                    >
                      <Sliders size={16} />
                    </button>
                  )}
              </div>

              {escalaInfo && (
                <div className="scale-info" role="status" aria-live="polite">
                  <div className="scale-description">{escalaInfo.descricao}</div>
                  <div className="scale-details">
                    <span className="scale-hours">
                      {(escalaInfo.horasPorDia / 60).toFixed(1)}h/dia
                    </span>
                    <span className="scale-weekly">
                      {escalaInfo.horasSemana}h/semana
                    </span>
                    {escalaInfo.temIntervalo && (
                      <span className="scale-interval">
                        Intervalo: {escalaInfo.intervaloMinutos}min
                      </span>
                    )}
                    {escalaAtual === "escala_personalizada" && (
                      <span className="scale-custom-badge">Escala sob medida</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="controls-period">
            <label className="controls-label">Periodo em foco</label>

            <div className="controls-selects">
              <select
                value={mesAtual}
                onChange={handleMesChange}
                className="select"
                title="Selecione o mes para analise"
                aria-label="Mes para analise"
              >
                {MESES.map((mes, indice) => (
                  <option key={indice} value={indice}>
                    {mes}
                  </option>
                ))}
              </select>

              <select
                value={anoAtual}
                onChange={handleAnoChange}
                className="select"
                title="Selecione o ano para analise"
                aria-label="Ano para analise"
              >
                {anos.map((ano) => (
                  <option key={ano} value={ano}>
                    {ano}
                  </option>
                ))}
              </select>
            </div>

            <div className="period-info">
              <span className="period-detail">
                {diasRegistrados}/{diasUteis} dias registrados
              </span>
              <span className="period-detail period-detail-secondary">
                {diasTrabalhados} com horarios completos
              </span>
              {diasRegistrados === diasUteis && (
                <span className="period-complete">Periodo preenchido</span>
              )}
            </div>
          </div>

          <div className="controls-actions">
            <button
              onClick={handleAdicionarClick}
              disabled={!podeAdicionarDia}
              className="btn-premium"
              title={tooltipAdicionar}
              aria-label={`${textoAdicionar}. ${
                podeAdicionarDia ? "" : "Limite atingido"
              }`}
            >
              <Plus size={16} aria-hidden="true" />
              {textoAdicionar}
            </button>

            <button
              onClick={onGerarPDF}
              className="btn-action btn-danger"
              title={TOOLTIPS.GERAR_PDF || "Gerar relatorio em PDF"}
              aria-label="Gerar relatorio em PDF"
            >
              <FileText size={16} aria-hidden="true" />
              Baixar PDF
            </button>

            <button
              onClick={onExportarDados}
              className="btn-action btn-success"
              title={TOOLTIPS.EXPORTAR_CSV || "Exportar dados em CSV"}
              aria-label="Exportar dados em CSV"
            >
              <Download size={16} aria-hidden="true" />
              Baixar CSV
            </button>

            <button
              onClick={handleImportarClick}
              className="btn-action btn-info"
              title={TOOLTIPS.IMPORTAR_CSV || "Importar dados de CSV"}
              aria-label="Importar dados de arquivo CSV"
            >
              <Upload size={16} aria-hidden="true" />
              Importar CSV
            </button>

            <input
              id="import-input"
              type="file"
              accept=".csv"
              onChange={onImportarDados}
              style={{ display: "none" }}
              aria-label="Arquivo CSV para importacao"
            />

            <button
              onClick={onLimparDados}
              className="btn-action btn-danger"
              title={TOOLTIPS.LIMPAR_DADOS || "Limpar todos os dados"}
              aria-label="Limpar todos os dados registrados"
            >
              <Trash2 size={16} aria-hidden="true" />
              Limpar tudo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
