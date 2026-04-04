import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Calendar, Moon, Trash2 } from "lucide-react";
import { JORNADA_PADRAO } from "../constants/constants";
import { DateUtils } from "../utils/dateUtils";

export const RegistrosTable = ({
  registrosMes,
  onAtualizarRegistro,
  onRemoverRegistro,
  onHandleTimeChange,
  escalaAtual,
  escalaPersonalizada,
}) => {
  const [alertas, setAlertas] = useState({});

  const escalaInfo = useMemo(
    () => DateUtils.obterEscalaInfo(escalaAtual, escalaPersonalizada),
    [escalaAtual, escalaPersonalizada]
  );

  useEffect(() => {
    const novosAlertas = {};

    registrosMes.forEach((registro) => {
      const validacao = DateUtils.validarHorarios(
        registro.entrada,
        registro.saida,
        registro.inicioIntervalo,
        registro.fimIntervalo
      );

      if (!validacao.valido) {
        novosAlertas[registro.id] = validacao.mensagem;
      }
    });

    setAlertas(novosAlertas);
  }, [registrosMes]);

  const handleIntervaloChange = (registroId, campo, valor) => {
    const registro = registrosMes.find((item) => item.id === registroId);
    if (!registro) return;

    onAtualizarRegistro(
      registroId,
      campo,
      valor ? DateUtils.criarDataHoraLocal(registro.data, valor) : ""
    );
  };

  if (registrosMes.length === 0) {
    return (
      <div className="table-container">
        <div className="empty-state">
          <Calendar size={48} className="empty-state-icon" />
          <h3>Nenhum registro neste periodo</h3>
          <p>Use o botao "Adicionar registro" para comecar a preencher a sua jornada.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="table-container">
      <div className="table-wrapper">
        <table className="registros-table">
          <thead>
            <tr className="table-header">
              <th className="table-header-cell">Data</th>
              <th className="table-header-cell">Entrada</th>
              <th className="table-header-cell">Saida</th>
              {escalaInfo?.temIntervalo && (
                <>
                  <th className="table-header-cell">Inicio Intervalo</th>
                  <th className="table-header-cell">Fim Intervalo</th>
                </>
              )}
              <th className="table-header-cell">H. Trabalhadas</th>
              <th className="table-header-cell">Resultado</th>
              <th className="table-header-cell">Acoes</th>
            </tr>
          </thead>

          <tbody>
            {registrosMes.map((registro) => {
              const horasTrabalhadas = DateUtils.calcularHorasTrabalhadas(
                registro.entrada,
                registro.saida,
                registro.inicioIntervalo,
                registro.fimIntervalo
              );

              const diferenca =
                horasTrabalhadas > 0
                  ? horasTrabalhadas - (escalaInfo?.horasPorDia || JORNADA_PADRAO)
                  : 0;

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
                  <td className="table-cell">
                    <div className="input-group">
                      <input
                        type="date"
                        value={registro.data}
                        onChange={(event) =>
                          onAtualizarRegistro(
                            registro.id,
                            "data",
                            event.target.value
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
                    {hasAlert && <div className="alert-message">{hasAlert}</div>}
                  </td>

                  <td className="table-cell">
                    <input
                      type="time"
                      value={DateUtils.extrairHorario(registro.entrada)}
                      onChange={(event) =>
                        onHandleTimeChange(registro.id, "entrada", event.target.value)
                      }
                      className="table-input"
                      title="Horario de entrada"
                    />
                  </td>

                  <td className="table-cell">
                    <input
                      type="time"
                      value={DateUtils.extrairHorario(registro.saida)}
                      onChange={(event) =>
                        onHandleTimeChange(registro.id, "saida", event.target.value)
                      }
                      className="table-input"
                      title="Horario de saida"
                    />
                  </td>

                  {escalaInfo?.temIntervalo && (
                    <>
                      <td className="table-cell">
                        <input
                          type="time"
                          value={DateUtils.extrairHorario(registro.inicioIntervalo)}
                          onChange={(event) =>
                            handleIntervaloChange(
                              registro.id,
                              "inicioIntervalo",
                              event.target.value
                            )
                          }
                          className="table-input table-input-intervalo"
                          title="Inicio do intervalo"
                          placeholder="--:--"
                        />
                      </td>

                      <td className="table-cell">
                        <input
                          type="time"
                          value={DateUtils.extrairHorario(registro.fimIntervalo)}
                          onChange={(event) =>
                            handleIntervaloChange(
                              registro.id,
                              "fimIntervalo",
                              event.target.value
                            )
                          }
                          className="table-input table-input-intervalo"
                          title="Fim do intervalo"
                          placeholder="--:--"
                        />
                      </td>
                    </>
                  )}

                  <td className="table-cell">
                    <div className="horas-trabalhadas-cell">
                      <span className="badge badge-blue">
                        {horasTrabalhadas > 0
                          ? DateUtils.formatarMinutos(horasTrabalhadas)
                          : "0:00h"}
                      </span>
                      {ehTurnoNoturno && (
                        <span className="turno-noturno-badge" title="Turno noturno">
                          Noite
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="table-cell">
                    <span
                      className={`badge ${
                        horasTrabalhadas === 0
                          ? "badge-gray"
                          : diferenca > 0
                          ? "badge-green"
                          : diferenca < 0
                          ? "badge-red"
                          : "badge-gray"
                      }`}
                      title={
                        diferenca > 0
                          ? "Horas extras"
                          : diferenca < 0
                          ? "Horas em debito"
                          : "Meta atingida"
                      }
                    >
                      {DateUtils.formatarMinutos(diferenca)}
                    </span>
                  </td>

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

      {registrosMes.some((registro) =>
        DateUtils.ehTurnoNoturno(registro.entrada, registro.saida)
      ) && (
        <div className="table-legend">
          <div className="legend-item">
            <Moon size={16} className="legend-icon" />
            <span>Turno noturno identificado quando a saida ocorre no dia seguinte.</span>
          </div>
        </div>
      )}

      {escalaInfo && (
        <div className="table-info">
          <div className="info-item">
            <strong>Escala atual:</strong> {escalaInfo.nome}
          </div>
          {escalaInfo.temIntervalo && (
            <div className="info-item">
              <strong>Intervalo padrao:</strong> {escalaInfo.intervaloMinutos} minutos
            </div>
          )}
          <div className="info-item">
            <strong>Jornada diaria:</strong> {(escalaInfo.horasPorDia / 60).toFixed(1)}h
          </div>
        </div>
      )}
    </div>
  );
};
