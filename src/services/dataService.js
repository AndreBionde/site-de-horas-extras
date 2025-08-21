import { DateUtils } from '../utils/dateUtils';
import { PDFUtils } from '../utils/PDFUtils';

/**
 * Serviços para manipulação de dados com suporte a escalas de trabalho e intervalos
 * 
 * Versão atualizada com:
 * - Suporte a campos de intervalo
 * - Tratamento de turnos noturnos
 * - Validações aprimoradas
 */
export const DataService = {
  
  // ===============================
  // OPERAÇÕES CRUD DE REGISTROS
  // ===============================
  
  /**
   * Adiciona novo registro de dia trabalhado
   */
  adicionarRegistro: (registros, setRegistros, resumo, mesAtual, anoAtual, escalaAtual) => {
    // Validação de limite
    if (resumo.diasTrabalhados >= resumo.diasUteis) {
      alert(`⚠️ Limite atingido! Você já registrou ${resumo.diasUteis} dias úteis para este mês.`);
      return;
    }

    // Determinar data padrão
    const hoje = new Date();
    const ehMesAtual = mesAtual === hoje.getMonth() && anoAtual === hoje.getFullYear();

    let dataParaUsar;
    if (ehMesAtual) {
      dataParaUsar = hoje;
    } else {
      dataParaUsar = new Date(anoAtual, mesAtual, 1);
    }

    const dataFormatada = dataParaUsar.toISOString().split("T")[0];

    // Criar novo registro com campos de intervalo
    const novoRegistro = {
      id: `${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      data: dataFormatada,
      entrada: "",
      saida: "",
      inicioIntervalo: "", // Novo campo
      fimIntervalo: "",    // Novo campo
    };

    console.log("➕ Adicionando novo registro:", novoRegistro);
    setRegistros((registrosAtuais) => [...registrosAtuais, novoRegistro]);
  },

  /**
   * Remove registro específico após confirmação
   */
  removerRegistro: (setRegistros, id) => {
    const confirmacao = window.confirm(
      "🗑️ Tem certeza que deseja excluir este registro?\n\nEsta ação não pode ser desfeita."
    );
    
    if (confirmacao) {
      console.log("🗑️ Removendo registro:", id);
      setRegistros((registrosAtuais) => 
        registrosAtuais.filter((registro) => registro.id !== id)
      );
    }
  },

  /**
   * Atualiza campo específico de um registro
   */
  atualizarRegistro: (setRegistros, id, campo, valor) => {
    console.log(`✏️ Atualizando registro ${id}: ${campo} = ${valor}`);
    
    setRegistros((registrosAtuais) =>
      registrosAtuais.map((registro) => 
        registro.id === id 
          ? { ...registro, [campo]: valor }
          : registro
      )
    );
  },

  /**
   * Manipula mudanças em campos de horário (entrada/saída)
   */
  handleTimeChange: (registros, setRegistros, id, campo, valor) => {
    if (valor) {
      const registro = registros.find((r) => r.id === id);
      
      if (registro) {
        const [hours, minutes] = valor.split(":");
        const dataCompleta = new Date(registro.data + "T00:00:00");
        dataCompleta.setHours(parseInt(hours), parseInt(minutes), 0, 0);
        
        DataService.atualizarRegistro(
          setRegistros, 
          id, 
          campo, 
          dataCompleta.toISOString()
        );
      }
    } else {
      DataService.atualizarRegistro(setRegistros, id, campo, "");
    }
  },

  // ===============================
  // GERAÇÃO DE RELATÓRIOS
  // ===============================

  /**
   * Gera relatório PDF do período atual
   */
  gerarPDF: async (registrosMes, resumo, mesAtual, anoAtual, escalaAtual) => {
    try {
      console.log("📄 Iniciando geração de PDF...");
      
      const sucesso = await PDFUtils.gerarRelatorioPDF(
        registrosMes, 
        resumo, 
        mesAtual, 
        anoAtual, 
        escalaAtual
      );
      
      if (sucesso) {
        alert("✅ Relatório PDF gerado com sucesso!");
      } else {
        alert("❌ Erro ao gerar relatório PDF.");
      }
    } catch (error) {
      console.error("❌ Erro ao gerar PDF:", error);
      alert("❌ Erro inesperado ao gerar relatório PDF.");
    }
  },

  // ===============================
  // IMPORTAÇÃO E EXPORTAÇÃO DE DADOS
  // ===============================

  /**
   * Exporta dados para arquivo CSV com suporte a intervalos
   */
  exportarDados: (registros, resumo, escalaAtual) => {
    try {
      console.log("📤 Iniciando exportação de dados...");
      
      const escalaInfo = DateUtils.obterEscalaInfo(escalaAtual);
      
      // Cabeçalho expandido
      const cabecalho = [
        "Data", 
        "Entrada", 
        "Saída", 
        "Início Intervalo",
        "Fim Intervalo",
        "Horas Trabalhadas", 
        "Diferença da Jornada", 
        "Status", 
        "Turno Noturno",
        "Escala"
      ];

      const linhasCSV = registros.map((registro) => {
        const horasTrabalhadas = DateUtils.calcularHorasTrabalhadas(
          registro.entrada, 
          registro.saida,
          registro.inicioIntervalo,
          registro.fimIntervalo
        );
        const diferenca = horasTrabalhadas > 0 
          ? horasTrabalhadas - escalaInfo.horasPorDia 
          : 0;

        let status = "Normal";
        if (diferenca > 0) status = "Hora Extra";
        if (diferenca < 0) status = "Débito";
        if (horasTrabalhadas === 0) status = "Sem Registro";

        const ehTurnoNoturno = DateUtils.ehTurnoNoturno(registro.entrada, registro.saida);

        return [
          DateUtils.formatarData(registro.data),
          registro.entrada ? DateUtils.formatarHora(registro.entrada) : "",
          registro.saida ? DateUtils.formatarHora(registro.saida) : "",
          registro.inicioIntervalo ? DateUtils.formatarHora(registro.inicioIntervalo) : "",
          registro.fimIntervalo ? DateUtils.formatarHora(registro.fimIntervalo) : "",
          horasTrabalhadas > 0 ? DateUtils.formatarMinutos(horasTrabalhadas) : "0:00h",
          horasTrabalhadas > 0 ? DateUtils.formatarMinutos(diferenca) : "0:00h",
          status,
          ehTurnoNoturno ? "Sim" : "Não",
          escalaInfo.nome,
        ];
      });

      // Linha de resumo
      const resumoLinha = [
        "--- RESUMO DO PERÍODO ---", 
        "", 
        "",
        "",
        "",
        DateUtils.formatarMinutos(resumo.horasTrabalhadasTotal),
        DateUtils.formatarMinutos(resumo.saldoFinal),
        `${resumo.diasTrabalhados}/${resumo.diasUteis} dias`,
        "",
        escalaInfo.nome,
      ];

      // Linha de configuração da escala
      const configEscalaLinha = [
        "--- CONFIGURAÇÃO DA ESCALA ---", 
        escalaInfo.nome,
        escalaInfo.descricao,
        `${escalaInfo.horasPorDia / 60}h/dia`,
        escalaInfo.temIntervalo ? `${escalaInfo.intervaloMinutos}min intervalo` : "Sem intervalo",
        `${escalaInfo.horasSemana}h/semana`,
        "",
        "",
        "",
        ""
      ];

      // Combinar todas as linhas
      const todasLinhas = [
        cabecalho, 
        ...linhasCSV, 
        [""], 
        resumoLinha, 
        [""], 
        configEscalaLinha
      ];

      // Converter para CSV
      const csvContent = todasLinhas
        .map((linha) => linha.map((campo) => `"${campo}"`).join(","))
        .join("\n");

      // Criar e baixar arquivo
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      const nomeArquivo = `horas-extras-${escalaInfo.nome
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-')}-${new Date().toISOString().split("T")[0]}.csv`;

      link.href = url;
      link.download = nomeArquivo;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      alert("✅ Dados exportados com sucesso em formato CSV!");
      console.log("📤 Exportação concluída:", nomeArquivo);

    } catch (error) {
      console.error("❌ Erro ao exportar CSV:", error);
      alert("❌ Erro ao exportar dados. Tente novamente.");
    }
  },

  /**
   * Importa dados de arquivo CSV com suporte a intervalos
   */
  importarDados: (setRegistros, event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      alert("❌ Por favor, selecione um arquivo CSV válido.");
      return;
    }

    console.log("📥 Iniciando importação de:", file.name);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const csvContent = e.target.result;
        const linhas = csvContent.split("\n");

        if (linhas.length < 2) {
          alert("❌ Arquivo CSV vazio ou inválido.");
          return;
        }

        const cabecalho = linhas[0].split(",").map((col) => col.replace(/"/g, "").trim());
        const colunasEsperadas = ["Data", "Entrada", "Saída"];
        const temColunasBasicas = colunasEsperadas.some((col) =>
          cabecalho.some((header) => header.includes(col))
        );

        if (!temColunasBasicas) {
          alert("❌ Arquivo CSV não possui as colunas esperadas (Data, Entrada, Saída).");
          return;
        }

        const registrosImportados = [];

        for (let i = 1; i < linhas.length; i++) {
          const linha = linhas[i].trim();
          
          if (!linha || 
              linha.startsWith("---") || 
              linha.includes("RESUMO") || 
              linha.includes("CONFIGURAÇÃO")) {
            continue;
          }

          const campos = linha.split(",").map((campo) => campo.replace(/"/g, "").trim());

          if (campos.length >= 3 && campos[0] && !campos[0].startsWith("---")) {
            try {
              // Processar data
              let dataFormatada = campos[0];
              if (dataFormatada.includes("/")) {
                const [dia, mes, ano] = dataFormatada.split("/");
                dataFormatada = `${ano}-${mes.padStart(2, "0")}-${dia.padStart(2, "0")}`;
              }

              const entradaStr = campos[1];
              const saidaStr = campos[2];
              const inicioIntervaloStr = campos[3] || "";
              const fimIntervaloStr = campos[4] || "";

              // Processar horários
              const processarHorario = (horarioStr) => {
                if (!horarioStr || horarioStr === "") return "";
                
                const [hora, min] = horarioStr.split(":").map((x) => parseInt(x));
                if (!isNaN(hora) && !isNaN(min)) {
                  const horarioDate = new Date(dataFormatada + "T00:00:00");
                  horarioDate.setHours(hora, min, 0, 0);
                  return horarioDate.toISOString();
                }
                return "";
              };

              const entradaISO = processarHorario(entradaStr);
              const saidaISO = processarHorario(saidaStr);
              const inicioIntervaloISO = processarHorario(inicioIntervaloStr);
              const fimIntervaloISO = processarHorario(fimIntervaloStr);

              // Criar registro importado com campos de intervalo
              registrosImportados.push({
                id: `${Date.now()}_${Math.random().toString(36).substring(2, 9)}_${i}`,
                data: dataFormatada,
                entrada: entradaISO,
                saida: saidaISO,
                inicioIntervalo: inicioIntervaloISO,
                fimIntervalo: fimIntervaloISO,
              });
              
            } catch (error) {
              console.warn(`⚠️ Erro na linha ${i + 1}:`, error);
              continue;
            }
          }
        }

        if (registrosImportados.length === 0) {
          alert("❌ Nenhum registro válido encontrado no arquivo CSV.");
          return;
        }

        const confirmacao = window.confirm(
          `📊 Foram encontrados ${registrosImportados.length} registros válidos.\n\n` +
          `⚠️ Deseja substituir todos os dados atuais pelos dados importados?\n\n` +
          `Esta ação não pode ser desfeita.`
        );
        
        if (confirmacao) {
          setRegistros(registrosImportados);
          alert(`✅ ${registrosImportados.length} registros importados com sucesso!`);
          console.log("📥 Importação concluída:", registrosImportados.length, "registros");
        }
        
      } catch (error) {
        console.error("❌ Erro ao processar CSV:", error);
        alert("❌ Erro ao processar arquivo CSV. Verifique o formato e tente novamente.");
      }
    };

    reader.readAsText(file);
    event.target.value = "";
  },

  // ===============================
  // GERENCIAMENTO DE DADOS
  // ===============================

  /**
   * Remove todos os dados da aplicação
   */
  limparDados: (setRegistros) => {
    const primeiraConfirmacao = window.confirm(
      "🗑️ Tem certeza que deseja limpar TODOS os dados?\n\n" +
      "Esta ação removerá permanentemente:\n" +
      "• Todos os registros de ponto\n" +
      "• Histórico de horas trabalhadas\n" +
      "• Configurações salvas\n\n" +
      "Esta ação não pode ser desfeita."
    );
    
    if (primeiraConfirmacao) {
      const segundaConfirmacao = window.confirm(
        "⚠️ ATENÇÃO: CONFIRMAÇÃO FINAL\n\n" +
        "Todos os registros serão perdidos permanentemente.\n\n" +
        "Tem certeza absoluta que deseja continuar?"
      );
      
      if (segundaConfirmacao) {
        console.log("🗑️ Iniciando limpeza completa dos dados...");
        
        setRegistros([]);
        
        try {
          if (typeof window !== 'undefined' && window.localStorage) {
            localStorage.removeItem("registrosHorasExtras");
            localStorage.removeItem("escalaTrabalho");
            localStorage.removeItem("escalaPersonalizada");
            console.log("🗑️ localStorage limpo");
          }
        } catch (error) {
          console.warn("⚠️ Erro ao limpar localStorage:", error);
        }
        
        alert("✅ Todos os dados foram removidos com sucesso.");
        console.log("🗑️ Limpeza concluída");
      }
    }
  }
};