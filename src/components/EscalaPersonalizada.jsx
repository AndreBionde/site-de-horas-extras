import { useEffect, useState } from "react";
import { Calendar, Clock, Save, Settings, X } from "lucide-react";
import { DIAS_SEMANA, MENSAGENS, OPCOES_INTERVALO, TOOLTIPS } from "../constants/constants";

export const EscalaPersonalizada = ({
  isOpen,
  onClose,
  onSave,
  configuracaoAtual = null,
}) => {
  const [nome, setNome] = useState("Minha Escala");
  const [horasPorDia, setHorasPorDia] = useState(8);
  const [diasSelecionados, setDiasSelecionados] = useState([1, 2, 3, 4, 5]);
  const [temIntervalo, setTemIntervalo] = useState(true);
  const [intervaloMinutos, setIntervaloMinutos] = useState(60);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    const config = configuracaoAtual || {};
    setNome(config.nome || "Minha Escala");
    setHorasPorDia(config.horasPorDia ? config.horasPorDia / 60 : 8);
    setDiasSelecionados(config.diasUteis || [1, 2, 3, 4, 5]);
    setTemIntervalo(config.temIntervalo !== false);
    setIntervaloMinutos(config.intervaloMinutos || 60);
    setErro("");
  }, [isOpen, configuracaoAtual]);

  const toggleDia = (diaSemana) => {
    setDiasSelecionados((diasAtuais) => {
      if (diasAtuais.includes(diaSemana)) {
        const novosDias = diasAtuais.filter((dia) => dia !== diaSemana);
        return novosDias.length > 0 ? novosDias : diasAtuais;
      }

      return [...diasAtuais, diaSemana].sort();
    });
  };

  const validarConfiguracao = () => {
    if (!nome.trim()) {
      setErro("Nome da escala e obrigatorio.");
      return false;
    }

    if (!Number.isFinite(Number(horasPorDia)) || horasPorDia < 1 || horasPorDia > 16) {
      setErro("Horas por dia deve estar entre 1 e 16.");
      return false;
    }

    if (diasSelecionados.length === 0) {
      setErro("Selecione pelo menos um dia de trabalho.");
      return false;
    }

    setErro("");
    return true;
  };

  const handleSalvar = async () => {
    if (!validarConfiguracao()) return;

    await onSave({
      id: "escala_personalizada",
      nome: nome.trim(),
      descricao: `Escala personalizada: ${diasSelecionados.length} dias, ${horasPorDia}h/dia`,
      horasPorDia: Number(horasPorDia) * 60,
      diasUteis: diasSelecionados,
      horasSemana: Number(horasPorDia) * diasSelecionados.length,
      temIntervalo,
      intervaloMinutos: temIntervalo ? intervaloMinutos : 0,
      personalizavel: true,
      configuradoEm: new Date().toISOString(),
    });

    onClose();
    alert(MENSAGENS.SUCESSO.ESCALA_ALTERADA);
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal-content escala-personalizada-modal">
        <div className="modal-header">
          <div className="modal-title">
            <Settings size={24} />
            <h2>Configurar Escala Personalizada</h2>
          </div>
          <button className="modal-close-btn" onClick={onClose} title="Fechar">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {erro && <div className="alert alert-danger">{erro}</div>}

          <div className="form-group">
            <label className="form-label">
              <Calendar size={16} />
              Nome da Escala
            </label>
            <input
              type="text"
              className="form-input"
              value={nome}
              onChange={(event) => setNome(event.target.value)}
              placeholder="Ex: Minha Escala"
              maxLength={50}
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <Clock size={16} />
              Horas por Dia de Trabalho
            </label>
            <div className="form-input-group">
              <input
                type="number"
                className="form-input"
                value={horasPorDia}
                onChange={(event) =>
                  setHorasPorDia(event.target.value === "" ? "" : Number(event.target.value))
                }
                min="1"
                max="16"
                title={TOOLTIPS.HORAS_DIA}
              />
              <span className="input-suffix">horas</span>
            </div>
            <small className="form-hint">
              Jornada diaria sem contar o intervalo.
            </small>
          </div>

          <div className="form-group">
            <label className="form-label">Dias de Trabalho na Semana</label>
            <div className="dias-semana-selector">
              {DIAS_SEMANA.map((dia, index) => (
                <button
                  key={index}
                  type="button"
                  className={`dia-btn ${diasSelecionados.includes(index) ? "active" : ""}`}
                  onClick={() => toggleDia(index)}
                  title={`${diasSelecionados.includes(index) ? "Remover" : "Adicionar"} ${dia}`}
                >
                  <span className="dia-letra">{dia.charAt(0)}</span>
                  <span className="dia-nome">{dia}</span>
                </button>
              ))}
            </div>
            <small className="form-hint">
              Selecionados: {diasSelecionados.length} dias/semana
            </small>
          </div>

          <div className="form-group">
            <label className="form-label">Intervalo de Trabalho</label>
            <div className="checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={temIntervalo}
                  onChange={(event) => setTemIntervalo(event.target.checked)}
                />
                <span className="checkbox-text">
                  Possui intervalo para almoco/descanso
                </span>
              </label>
            </div>

            {temIntervalo && (
              <div className="form-input-group">
                <select
                  className="form-select"
                  value={intervaloMinutos}
                  onChange={(event) => setIntervaloMinutos(Number(event.target.value))}
                  title={TOOLTIPS.INTERVALO_TEMPO}
                >
                  {OPCOES_INTERVALO.map((opcao) => (
                    <option key={opcao.valor} value={opcao.valor}>
                      {opcao.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="configuracao-preview">
            <h3>Resumo da Configuracao</h3>
            <div className="preview-content">
              <div className="preview-item">
                <strong>Nome:</strong> {nome || "Nao definido"}
              </div>
              <div className="preview-item">
                <strong>Jornada:</strong> {Number(horasPorDia || 0)}h por dia
              </div>
              <div className="preview-item">
                <strong>Dias:</strong> {diasSelecionados.length} dias/semana
              </div>
              <div className="preview-item">
                <strong>Total semanal:</strong>{" "}
                {(Number(horasPorDia || 0) * diasSelecionados.length).toFixed(1)}h/semana
              </div>
              <div className="preview-item">
                <strong>Intervalo:</strong>{" "}
                {temIntervalo ? `${intervaloMinutos} min` : "Sem intervalo"}
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose} type="button">
            <X size={16} />
            Cancelar
          </button>

          <button className="btn-primary" onClick={handleSalvar} type="button">
            <Save size={16} />
            Salvar Configuracao
          </button>
        </div>
      </div>
    </div>
  );
};
