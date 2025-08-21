import { useState, useEffect } from "react";
import { Settings, Clock, Calendar, Save, X } from "lucide-react";
import {
  DIAS_SEMANA,
  OPCOES_INTERVALO,
  STORAGE_KEYS,
  MENSAGENS,
  TOOLTIPS,
} from "../constants/constants";

/**
 * Componente EscalaPersonalizada - Configurador de escala de trabalho personalizada
 *
 * Permite ao usuário definir:
 * - Dias da semana de trabalho
 * - Quantidade de horas por dia
 * - Tempo de intervalo
 * - Nome personalizado para a escala
 *
 * @component
 * @param {Object} props - Propriedades do componente
 * @param {boolean} props.isOpen - Se o modal está aberto
 * @param {Function} props.onClose - Callback para fechar o modal
 * @param {Function} props.onSave - Callback para salvar a configuração
 * @param {Object} props.configuracaoAtual - Configuração atual da escala personalizada
 */
export const EscalaPersonalizada = ({
  isOpen,
  onClose,
  onSave,
  configuracaoAtual = null,
}) => {
  // Estados do formulário
  const [nome, setNome] = useState("Minha Escala");
  const [horasPorDia, setHorasPorDia] = useState(8);
  const [diasSelecionados, setDiasSelecionados] = useState([1, 2, 3, 4, 5]); // Seg-Sex padrão
  const [temIntervalo, setTemIntervalo] = useState(true);
  const [intervaloMinutos, setIntervaloMinutos] = useState(60);
  const [erro, setErro] = useState("");

  // Carregar configuração atual quando abrir o modal
  useEffect(() => {
    if (isOpen) {
      // Tentar carregar configuração salva
      const configSalva = localStorage.getItem(
        STORAGE_KEYS.ESCALA_PERSONALIZADA
      );
      let config = null;

      if (configSalva) {
        try {
          config = JSON.parse(configSalva);
        } catch (error) {
          console.warn("Erro ao carregar configuração salva:", error);
        }
      }

      // Usar configuração atual ou padrões
      const configParaUsar = configuracaoAtual || config || {};

      setNome(configParaUsar.nome || "Minha Escala");
      setHorasPorDia(
        configParaUsar.horasPorDia ? configParaUsar.horasPorDia / 60 : 8
      );
      setDiasSelecionados(configParaUsar.diasUteis || [1, 2, 3, 4, 5]);
      setTemIntervalo(configParaUsar.temIntervalo !== false);
      setIntervaloMinutos(configParaUsar.intervaloMinutos || 60);
      setErro("");
    }
  }, [isOpen, configuracaoAtual]);

  /**
   * Toggle de seleção de dias da semana
   */
  const toggleDia = (diaSemana) => {
    setDiasSelecionados((prev) => {
      if (prev.includes(diaSemana)) {
        // Remover o dia (mas garantir que pelo menos 1 dia permaneça)
        const novoArray = prev.filter((d) => d !== diaSemana);
        return novoArray.length > 0 ? novoArray : prev;
      } else {
        // Adicionar o dia
        return [...prev, diaSemana].sort();
      }
    });
  };

  /**
   * Validar configuração antes de salvar
   */
  const validarConfiguracao = () => {
    if (!nome.trim()) {
      setErro("Nome da escala é obrigatório");
      return false;
    }

    if (horasPorDia < 1 || horasPorDia > 16) {
      setErro("Horas por dia deve estar entre 1 e 16");
      return false;
    }

    if (diasSelecionados.length === 0) {
      setErro("Selecione pelo menos um dia de trabalho");
      return false;
    }

    if (temIntervalo && intervaloMinutos < 0) {
      setErro("Tempo de intervalo não pode ser negativo");
      return false;
    }

    setErro("");
    return true;
  };

  /**
   * Salvar configuração personalizada
   */
  const handleSalvar = () => {
    if (!validarConfiguracao()) {
      return;
    }

    const novaConfiguracao = {
      id: "escala_personalizada",
      nome: nome.trim(),
      descricao: `Escala personalizada: ${diasSelecionados.length} dias, ${horasPorDia}h/dia`,
      horasPorDia: horasPorDia * 60, // Converter para minutos
      diasUteis: diasSelecionados,
      horasSemana: horasPorDia * diasSelecionados.length,
      temIntervalo,
      intervaloMinutos: temIntervalo ? intervaloMinutos : 0,
      personalizavel: true,
      configuradoEm: new Date().toISOString(),
    };

    // Salvar no localStorage
    localStorage.setItem(
      STORAGE_KEYS.ESCALA_PERSONALIZADA,
      JSON.stringify(novaConfiguracao)
    );

    // Callback para atualizar a aplicação
    onSave(novaConfiguracao);
    onClose();

    alert(MENSAGENS.SUCESSO.ESCALA_ALTERADA);
  };

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-content escala-personalizada-modal">
        {/* Cabeçalho */}
        <div className="modal-header">
          <div className="modal-title">
            <Settings size={24} />
            <h2>Configurar Escala Personalizada</h2>
          </div>
          <button className="modal-close-btn" onClick={onClose} title="Fechar">
            <X size={20} />
          </button>
        </div>

        {/* Corpo do modal */}
        <div className="modal-body">
          {erro && <div className="alert alert-danger">{erro}</div>}

          {/* Nome da escala */}
          <div className="form-group">
            <label className="form-label">
              <Calendar size={16} />
              Nome da Escala
            </label>
            <input
              type="text"
              className="form-input"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Minha Escala de Trabalho"
              maxLength={50}
            />
          </div>

          {/* Horas por dia */}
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
                onChange={(e) => {
                  const val = e.target.value;
                  setHorasPorDia(val === "" ? "" : Number(val));
                }}
                min="1"
                max="16"
                title={TOOLTIPS.HORAS_DIA}
              />
              <span className="input-suffix">horas</span>
            </div>
            <small className="form-hint">
              Quantidade de horas que você trabalha por dia (sem contar
              intervalos)
            </small>
          </div>

          {/* Dias da semana */}
          <div className="form-group">
            <label className="form-label">Dias de Trabalho na Semana</label>
            <div className="dias-semana-selector">
              {DIAS_SEMANA.map((dia, index) => (
                <button
                  key={index}
                  type="button"
                  className={`dia-btn ${
                    diasSelecionados.includes(index) ? "active" : ""
                  }`}
                  onClick={() => toggleDia(index)}
                  title={`${
                    diasSelecionados.includes(index) ? "Remover" : "Adicionar"
                  } ${dia}`}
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

          {/* Configuração de intervalo */}
          <div className="form-group">
            <label className="form-label">Intervalo de Trabalho</label>

            <div className="checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={temIntervalo}
                  onChange={(e) => setTemIntervalo(e.target.checked)}
                />
                <span className="checkbox-text">
                  Possui intervalo para almoço/descanso
                </span>
              </label>
            </div>

            {temIntervalo && (
              <div className="form-input-group">
                <select
                  className="form-select"
                  value={intervaloMinutos}
                  onChange={(e) => setIntervaloMinutos(Number(e.target.value))}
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

          {/* Preview da configuração */}
          <div className="configuracao-preview">
            <h3>Resumo da Configuração</h3>
            <div className="preview-content">
              <div className="preview-item">
                <strong>Nome:</strong> {nome || "Nome não definido"}
              </div>
              <div className="preview-item">
                <strong>Jornada:</strong> {horasPorDia}h por dia
              </div>
              <div className="preview-item">
                <strong>Dias:</strong> {diasSelecionados.length} dias/semana
              </div>
              <div className="preview-item">
                <strong>Total semanal:</strong>{" "}
                {(horasPorDia * diasSelecionados.length).toFixed(1)}h/semana
              </div>
              <div className="preview-item">
                <strong>Intervalo:</strong>{" "}
                {temIntervalo ? `${intervaloMinutos} min` : "Sem intervalo"}
              </div>
            </div>
          </div>
        </div>

        {/* Rodapé com ações */}
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose} type="button">
            <X size={16} />
            Cancelar
          </button>

          <button className="btn-primary" onClick={handleSalvar} type="button">
            <Save size={16} />
            Salvar Configuração
          </button>
        </div>
      </div>
    </div>
  );
};
