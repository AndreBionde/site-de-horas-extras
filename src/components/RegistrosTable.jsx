import { useState, useEffect } from "react";
import { Calendar, Trash2, AlertTriangle, Moon, Sun } from "lucide-react";
import { JORNADA_PADRAO } from "../constants/constants";
import { DateUtils } from "../utils/dateUtils";

/**
 * Componente RegistrosTable - Tabela interativa de registros de trabalho
 *
 * Versão atualizada com suporte a:
 * - Intervalos de trabalho (início e fim)
 * - Turnos noturnos (visuais especiais)
 * - Validação aprimorada
 * - Interface responsiva
 */
export const RegistrosTable = ({
  registrosMes,
  onAtualizarRegistro,
  onRemoverRegistro,
  onHandleTimeChange,
  escalaAtual,
}) => {
  const [alertas, setAlertas] = useState({});
  const [escalaInfo, setEscalaInfo] = useState(null);

  // Carregar informações da escala atual
  useEffect(() => {
    const info = DateUtils.obterEscalaInfo(escalaAtual);
    setEscalaInfo(info);
  }, [escalaAtual]);

  /**
   * Valida horários em tempo real
   */
  useEffect(() => {
    const novosAlertas = {};
    registrosMes.forEach((registro) => {
      if (registro.entrada && registro.saida) {
        const validacao = DateUtils.validarHorarios(
          registro.entrada,
          registro.saida,
          registro.inicioIntervalo,
          registro.fimIntervalo
        );
        if (!validacao.valido) {
          novosAlertas[registro.id] = validacao.mensagem;
        }
      }
    });
    setAlertas(novosAlertas);
  }, [registrosMes]);

  /**
   * Manipula mudanças em campos de intervalo
   */
  const handleIntervaloChange = (registroId, campo, valor) => {
    if (valor) {
      // Encontrar o registro correspondente
      const registro = registrosMes.find((r) => r.id === registroId);

      if (registro) {
        const [hours, minutes] = valor.split(":");
        const dataCompleta = new Date(registro.data + "T00:00:00");
        dataCompleta.setHours(parseInt(hours), parseInt(minutes), 0, 0);

        onAtualizarRegistro(registroId, campo, dataCompleta.toISOString());
      }
    } else {
      onAtualizarRegistro(registroId, campo, "");
    }
  };

  // Estado vazio
  if (registrosMes.length === 0) {
    return (
      <div className="table-container">
        <div className="empty-state">
          <Calendar size={48} className="empty-state-icon" />
          <h3>Nenhum registro encontrado</h3>
          <p>Clique em "Adicionar Dia" para começar</p>
        </div>
      </div>
    );
  }

  return (
    <div className="table-container">
      <div className="table-wrapper">
        <table className="registros-table">
          {/* Cabeçalho da tabela */}
          <thead>
            <tr className="table-header">
              <th className="table-header-cell">Data</th>
              <th className="table-header-cell">Entrada</th>
              <th className="table-header-cell">Saída</th>
              {escalaInfo?.temIntervalo && (
                <>
                  <th className="table-header-cell">Início Intervalo</th>
                  <th className="table-header-cell">Fim Intervalo</th>
                </>
              )}
              <th className="table-header-cell">H. Trabalhadas</th>
              <th className="table-header-cell">Resultado</th>
              <th className="table-header-cell">Ações</th>
            </tr>
          </thead>

          <tbody>
            {registrosMes.map((registro) => {
              // Cálculos para cada linha
              const horasTrabalhadas = DateUtils.calcularHorasTrabalhadas(
                registro.entrada,
                registro.saida,
                registro.inicioIntervalo,
                registro.fimIntervalo
              );

              let diferenca = 0;
              let mostrarResultado = false;

              if (horasTrabalhadas > 0) {
                diferenca =
                  horasTrabalhadas -
                  (escalaInfo?.horasPorDia || JORNADA_PADRAO);
                mostrarResultado = true;
              }

              const hasAlert = alertas[registro.id];
              const ehTurnoNoturno = DateUtils.ehTurnoNoturno(
                registro.entrada,
                registro.saida
              );

              return (
                <tr
                  key={registro.id}
                  className={`table-row ${hasAlert ? "table-row-error" : ""} ${
                    ehTurnoNoturno ? "table-row-noturno" : ""
                  }`}
                >
                  {/* Coluna Data */}
                  <td className="table-cell">
                    <div className="input-group">
                      <input
                        type="date"
                        value={registro.data}
                        onChange={(e) =>
                          onAtualizarRegistro(
                            registro.id,
                            "data",
                            e.target.value
                          )
                        }
                        className="table-input"
                      />
                      {ehTurnoNoturno && (
                        <Moon
                          size={16}
                          className="turno-noturno-icon"
                          title="Turno noturno"
                        />
                      )}
                      {hasAlert && (
                        <AlertTriangle size={16} className="alert-icon" />
                      )}
                    </div>
                    {hasAlert && (
                      <div className="alert-message">{hasAlert}</div>
                    )}
                  </td>

                  {/* Coluna Entrada */}
                  <td className="table-cell">
                    <input
                      type="time"
                      value={
                        registro.entrada
                          ? DateUtils.formatarHora(registro.entrada).substring(
                              0,
                              5
                            )
                          : ""
                      }
                      onChange={(e) =>
                        onHandleTimeChange(
                          registro.id,
                          "entrada",
                          e.target.value
                        )
                      }
                      className="table-input"
                      title="Horário de entrada"
                    />
                  </td>

                  {/* Coluna Saída */}
                  <td className="table-cell">
                    <input
                      type="time"
                      value={
                        registro.saida
                          ? DateUtils.formatarHora(registro.saida).substring(
                              0,
                              5
                            )
                          : ""
                      }
                      onChange={(e) =>
                        onHandleTimeChange(registro.id, "saida", e.target.value)
                      }
                      className="table-input"
                      title="Horário de saída"
                    />
                  </td>

                  {/* Colunas de Intervalo (condicionais) */}
                  {escalaInfo?.temIntervalo && (
                    <>
                      {/* Início do Intervalo */}
                      <td className="table-cell">
                        <input
                          type="time"
                          value={
                            registro.inicioIntervalo
                              ? DateUtils.formatarHora(
                                  registro.inicioIntervalo
                                ).substring(0, 5)
                              : ""
                          }
                          onChange={(e) =>
                            handleIntervaloChange(
                              registro.id,
                              "inicioIntervalo",
                              e.target.value
                            )
                          }
                          className="table-input table-input-intervalo"
                          title="Início do intervalo/almoço"
                          placeholder="--:--"
                        />
                      </td>

                      {/* Fim do Intervalo */}
                      <td className="table-cell">
                        <input
                          type="time"
                          value={
                            registro.fimIntervalo
                              ? DateUtils.formatarHora(
                                  registro.fimIntervalo
                                ).substring(0, 5)
                              : ""
                          }
                          onChange={(e) =>
                            handleIntervaloChange(
                              registro.id,
                              "fimIntervalo",
                              e.target.value
                            )
                          }
                          className="table-input table-input-intervalo"
                          title="Fim do intervalo/almoço"
                          placeholder="--:--"
                        />
                      </td>
                    </>
                  )}

                  {/* Coluna Horas Trabalhadas */}
                  <td className="table-cell">
                    <div className="horas-trabalhadas-cell">
                      <span className="badge badge-blue">
                        {horasTrabalhadas > 0
                          ? DateUtils.formatarMinutos(horasTrabalhadas)
                          : "0:00h"}
                      </span>
                      {ehTurnoNoturno && (
                        <span
                          className="turno-noturno-badge"
                          title="Turno noturno"
                        >
                          🌙
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Coluna Resultado (Extras/Débito) */}
                  <td className="table-cell">
                    {mostrarResultado ? (
                      <span
                        className={`badge ${
                          diferenca > 0
                            ? "badge-green"
                            : diferenca < 0
                            ? "badge-red"
                            : "badge-gray"
                        }`}
                        title={
                          diferenca > 0
                            ? "Horas extras"
                            : diferenca < 0
                            ? "Horas em débito"
                            : "Meta atingida"
                        }
                      >
                        {DateUtils.formatarMinutos(diferenca)}
                      </span>
                    ) : (
                      <span className="badge badge-gray">0:00h</span>
                    )}
                  </td>

                  {/* Coluna Ações */}
                  <td className="table-cell">
                    <div className="actions-cell">
                      <button
                        onClick={() => onRemoverRegistro(registro.id)}
                        className="delete-button"
                        title="Excluir registro"
                        aria-label={`Excluir registro do dia ${DateUtils.formatarData(
                          registro.data
                        )}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Legenda para turnos noturnos */}
      {registrosMes.some((r) =>
        DateUtils.ehTurnoNoturno(r.entrada, r.saida)
      ) && (
        <div className="table-legend">
          <div className="legend-item">
            <Moon size={16} className="legend-icon" />
            <span>Turno noturno (saída no dia seguinte)</span>
          </div>
        </div>
      )}

      {/* Informações da escala atual */}
      {escalaInfo && (
        <div className="table-info">
          <div className="info-item">
            <strong>Escala atual:</strong> {escalaInfo.nome}
          </div>
          {escalaInfo.temIntervalo && (
            <div className="info-item">
              <strong>Intervalo padrão:</strong> {escalaInfo.intervaloMinutos}{" "}
              minutos
            </div>
          )}
          <div className="info-item">
            <strong>Jornada diária:</strong>{" "}
            {(escalaInfo.horasPorDia / 60).toFixed(1)}h
          </div>
        </div>
      )}
    </div>
  );
};
