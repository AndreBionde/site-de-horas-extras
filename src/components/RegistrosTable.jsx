import { useState, useEffect } from "react";
import { Calendar, Trash2, AlertTriangle } from "lucide-react";
import { JORNADA_PADRAO } from "../constants/constants";
import { DateUtils } from "../utils/dateUtils";

/**
 * Componente RegistrosTable - Tabela interativa de registros de trabalho
 *
 * Funcionalidades principais:
 * - Exibição em formato tabela responsivo
 * - Validação em tempo real de horários
 * - Edição inline de dados (data, entrada, saída)
 * - Cálculo automático de horas trabalhadas e diferenças
 * - Indicadores visuais para resultados (extras/débito)
 * - Alertas para horários inválidos
 * - Suporte completo a tema claro/escuro
 *
 * @component
 * @param {Object} props - Propriedades do componente
 * @param {Array} props.registrosMes - Array com registros do período atual
 * @param {Function} props.onAtualizarRegistro - Callback para atualizar registro
 * @param {Function} props.onRemoverRegistro - Callback para remover registro
 * @param {Function} props.onHandleTimeChange - Callback específico para mudanças de horário
 */
export const RegistrosTable = ({
  registrosMes,
  onAtualizarRegistro,
  onRemoverRegistro,
  onHandleTimeChange,
}) => {
  const [alertas, setAlertas] = useState({});

  /**
   * Valida horários em tempo real sempre que registros mudam
   * Armazena mensagens de erro por ID do registro
   */
  useEffect(() => {
    const novosAlertas = {};
    registrosMes.forEach((registro) => {
      if (registro.entrada && registro.saida) {
        const validacao = DateUtils.validarHorarios(
          registro.entrada,
          registro.saida
        );
        if (!validacao.valido) {
          novosAlertas[registro.id] = validacao.mensagem;
        }
      }
    });
    setAlertas(novosAlertas);
  }, [registrosMes]);

  // Estado vazio - nenhum registro encontrado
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
              {[
                "Data",
                "Entrada",
                "Saída",
                "Horas Trabalhadas",
                "Resultado",
                "Ações",
              ].map((header) => (
                <th key={header} className="table-header-cell">
                  {header}
                </th>
              ))}
            </tr>
          </thead>

          {/* Corpo da tabela */}
          <tbody>
            {registrosMes.map((registro) => {
              // Cálculos para cada linha
              const horasTrabalhadas = DateUtils.calcularHorasTrabalhadas(
                registro.entrada,
                registro.saida
              );
              let diferenca = 0;
              let mostrarResultado = false;

              if (horasTrabalhadas > 0) {
                diferenca = horasTrabalhadas - JORNADA_PADRAO;
                mostrarResultado = true;
              }

              const hasAlert = alertas[registro.id];

              return (
                <tr
                  key={registro.id}
                  className={`table-row ${hasAlert ? "table-row-error" : ""}`}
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
                      {hasAlert && (
                        <AlertTriangle size={16} className="alert-icon" />
                      )}
                    </div>
                    {/* Mensagem de alerta */}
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
                    />
                  </td>

                  {/* Coluna Horas Trabalhadas */}
                  <td className="table-cell">
                    <span className="badge badge-blue">
                      {horasTrabalhadas > 0
                        ? DateUtils.formatarMinutos(horasTrabalhadas)
                        : "0:00h"}
                    </span>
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
                      >
                        {DateUtils.formatarMinutos(diferenca)}
                      </span>
                    ) : (
                      <span className="badge badge-gray">0:00h</span>
                    )}
                  </td>

                  {/* Coluna Ações */}
                  <td className="table-cell">
                    <button
                      onClick={() => onRemoverRegistro(registro.id)}
                      className="delete-button"
                      title="Excluir registro"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
