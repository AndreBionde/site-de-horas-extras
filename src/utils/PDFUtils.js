import { MESES } from '../constants/constants';
import { DateUtils } from './dateUtils';

/**
 * Gerador de relatórios PDF usando jsPDF com suporte completo a:
 * - Turnos noturnos (trabalho que cruza dias)
 * - Intervalos personalizáveis por escala
 * - Escalas de trabalho dinâmicas
 * - Configurações personalizadas pelo usuário
 * 
 * IMPORTANTE: Instalar jsPDF com: npm install jspdf
 */

// Importar jsPDF
import jsPDF from 'jspdf';

export const PDFUtils = {
  /**
   * Gerar relatório PDF completo com suporte a todas as escalas e funcionalidades
   */
  gerarRelatorioPDF: async (dados, resumo, mes, ano, escalaAtual) => {
    try {
      // Obter informações completas da escala atual
      const escalaInfo = DateUtils.obterEscalaInfo(escalaAtual);
      console.log('📄 Gerando PDF para escala:', escalaInfo.nome);

      // Criar nova instância do jsPDF
      const pdf = new jsPDF();
      
      // Configurações
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      let yPos = margin;
      
      // Cabeçalho com fundo azul
      pdf.setFillColor(30, 60, 114); // #1e3c72
      pdf.rect(0, 0, pageWidth, 30, 'F');
      
      pdf.setTextColor(255, 255, 255); // Branco
      pdf.setFontSize(20);
      pdf.setFont('helvetica', 'bold');
      pdf.text('RELATÓRIO DE HORAS EXTRAS', pageWidth / 2, 15, { align: 'center' });
      
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`${MESES[mes]} ${ano}`, pageWidth / 2, 22, { align: 'center' });
      
      // Informação da escala
      pdf.setFontSize(10);
      pdf.text(`Escala: ${escalaInfo.nome}`, pageWidth / 2, 28, { align: 'center' });
      
      // Resetar cor do texto para preto
      pdf.setTextColor(0, 0, 0);
      yPos = 40;
      
      // ===============================
      // INFORMAÇÕES DA ESCALA ATUAL
      // ===============================
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text('CONFIGURAÇÃO DA ESCALA', margin, yPos);
      
      yPos += 12;
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      
      const infoEscala = [
        `Nome: ${escalaInfo.nome}`,
        `Descrição: ${escalaInfo.descricao}`,
        `Jornada Diária: ${(escalaInfo.horasPorDia / 60).toFixed(1)} horas`,
        `Carga Horária Semanal: ${escalaInfo.horasSemana} horas`,
        `Intervalo: ${escalaInfo.temIntervalo ? `${escalaInfo.intervaloMinutos} minutos` : 'Sem intervalo'}`,
        `Dias de Trabalho: ${escalaInfo.diasUteis?.length || 'N/A'} dias por semana`
      ];
      
      infoEscala.forEach(item => {
        pdf.text(item, margin, yPos);
        yPos += 7;
      });
      
      yPos += 10;
      
      // ===============================
      // RESUMO MENSAL
      // ===============================
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text('RESUMO MENSAL', margin, yPos);
      
      yPos += 12;
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      
      const resumoItems = [
        `Dias Trabalhados: ${resumo.diasTrabalhados}/${resumo.diasUteis}`,
        `Horas Trabalhadas: ${DateUtils.formatarMinutos(resumo.horasTrabalhadasTotal)}`,
        `Horas Extras: ${DateUtils.formatarMinutos(resumo.totalExtras)}`,
        `Horas em Débito: ${DateUtils.formatarMinutos(resumo.totalDebito)}`,
        `Saldo Final: ${DateUtils.formatarMinutos(resumo.saldoFinal)}`,
        `Percentual Cumprido: ${resumo.percentualCumprido}%`,
        `Horas Esperadas no Período: ${DateUtils.formatarMinutos(resumo.horasEsperadas || 0)}`
      ];
      
      resumoItems.forEach(item => {
        pdf.text(item, margin, yPos);
        yPos += 8;
      });
      
      // Calcular estatísticas adicionais
      const estatisticas = DateUtils.calcularEstatisticas(dados, escalaAtual);
      
      yPos += 10;
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('ESTATÍSTICAS ADICIONAIS', margin, yPos);
      
      yPos += 12;
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      
      const estatisticasItems = [
        `Média Diária: ${DateUtils.formatarMinutos(estatisticas.mediaDiaria)}`,
        `Maior Jornada: ${DateUtils.formatarMinutos(estatisticas.maiorJornada)}`,
        `Menor Jornada: ${DateUtils.formatarMinutos(estatisticas.menorJornada)}`,
        `Dias Acima da Meta: ${estatisticas.diasAcimaMeta}`,
        `Dias Abaixo da Meta: ${estatisticas.diasAbaixoMeta}`,
        `Turnos Noturnos: ${estatisticas.turnosNoturnos}`,
        `Consistência: ${estatisticas.consistencia}%`
      ];
      
      estatisticasItems.forEach(item => {
        pdf.text(item, margin, yPos);
        yPos += 8;
      });
      
      // Espaço antes da tabela
      yPos += 15;
      
      // Verificar se precisa de nova página
      if (yPos > pageHeight - 100) {
        pdf.addPage();
        yPos = margin;
      }
      
      // ===============================
      // TABELA DE REGISTROS DETALHADOS
      // ===============================
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('REGISTROS DETALHADOS', margin, yPos);
      yPos += 15;
      
      // Definir colunas baseado na escala - CORREÇÃO: Movendo tabela para a esquerda
      const colunas = [
        { label: 'Data', width: 22, x: margin },
        { label: 'Entrada', width: 22, x: margin + 22 },
        { label: 'Saída', width: 22, x: margin + 44 }
      ];
      
      let proximoX = margin + 66;
      
      // Adicionar colunas de intervalo se a escala tiver
      if (escalaInfo.temIntervalo) {
        colunas.push(
          { label: 'Iní. Int.', width: 20, x: proximoX },
          { label: 'Fim Int.', width: 20, x: proximoX + 20 }
        );
        proximoX += 40;
      }
      
      // Colunas finais - CORREÇÃO: Ajustando larguras para dar mais espaço ao Status
      colunas.push(
        { label: 'H. Trab.', width: 22, x: proximoX },
        { label: 'Diferença', width: 22, x: proximoX + 22 },
        { label: 'Status', width: 35, x: proximoX + 44 } // Aumentei a largura do Status
      );
      
      // Cabeçalho da tabela
      const alturaHeader = 12;
      pdf.setFillColor(240, 240, 240); // Cinza claro
      pdf.rect(margin, yPos - 6, pageWidth - (margin * 2), alturaHeader, 'F');
      
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(0, 0, 0); // CORREÇÃO: Garantir que o cabeçalho seja preto
      
      colunas.forEach(coluna => {
        pdf.text(coluna.label, coluna.x, yPos);
      });
      
      yPos += 12;
      
      // ===============================
      // DADOS DA TABELA
      // ===============================
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.setTextColor(0, 0, 0); // CORREÇÃO: Garantir que o texto da tabela seja preto
      
      dados.forEach((registro, index) => {
        // Verificar se precisa de nova página
        if (yPos > pageHeight - 30) {
          pdf.addPage();
          yPos = margin;
          
          // Repetir cabeçalho da tabela na nova página
          pdf.setFillColor(240, 240, 240);
          pdf.rect(margin, yPos - 6, pageWidth - (margin * 2), alturaHeader, 'F');
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(9);
          pdf.setTextColor(0, 0, 0); // CORREÇÃO: Garantir cor preta no cabeçalho
          
          colunas.forEach(coluna => {
            pdf.text(coluna.label, coluna.x, yPos);
          });
          
          yPos += 12;
          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(8);
          pdf.setTextColor(0, 0, 0); // CORREÇÃO: Resetar cor para preto
        }
        
        // Linha zebrada
        if (index % 2 === 0) {
          pdf.setFillColor(252, 252, 252);
          pdf.rect(margin, yPos - 4, pageWidth - (margin * 2), 10, 'F');
        }
        
        // Calcular valores para esta linha
        const horasTrabalhadas = DateUtils.calcularHorasTrabalhadas(
          registro.entrada, 
          registro.saida,
          registro.inicioIntervalo,
          registro.fimIntervalo
        );
        
        const diferenca = horasTrabalhadas > 0 ? horasTrabalhadas - escalaInfo.horasPorDia : 0;
        const ehTurnoNoturno = DateUtils.ehTurnoNoturno(registro.entrada, registro.saida);
        
        // Determinar status
        let status = 'Normal';
        let statusCor = [0, 0, 0]; // Preto
        
        if (horasTrabalhadas === 0) {
          status = 'Vazio';
          statusCor = [128, 128, 128]; // Cinza
        } else if (diferenca > 0) {
          status = ehTurnoNoturno ? 'Extra (Noturno)' : 'Extra';
          statusCor = [16, 185, 129]; // Verde
        } else if (diferenca < 0) {
          status = ehTurnoNoturno ? 'Débito (Noturno)' : 'Débito';
          statusCor = [239, 68, 68]; // Vermelho
        } else {
          status = ehTurnoNoturno ? 'Meta (Noturno)' : 'Meta';
          statusCor = [0, 0, 0]; // Preto
        }
        
        // Dados das colunas
        let colIndex = 0;
        
        // Data
        pdf.setTextColor(0, 0, 0); // CORREÇÃO: Garantir cor preta para a data
        pdf.text(DateUtils.formatarData(registro.data), colunas[colIndex].x, yPos);
        colIndex++;
        
        // Entrada
        pdf.setTextColor(0, 0, 0); // CORREÇÃO: Garantir cor preta
        pdf.text(
          registro.entrada ? DateUtils.formatarHora(registro.entrada) : '--:--', 
          colunas[colIndex].x, yPos
        );
        colIndex++;
        
        // Saída
        pdf.setTextColor(0, 0, 0); // CORREÇÃO: Garantir cor preta
        pdf.text(
          registro.saida ? DateUtils.formatarHora(registro.saida) : '--:--', 
          colunas[colIndex].x, yPos
        );
        colIndex++;
        
        // Intervalos (se a escala tiver)
        if (escalaInfo.temIntervalo) {
          // Início do intervalo
          pdf.setTextColor(0, 0, 0); // CORREÇÃO: Garantir cor preta
          pdf.text(
            registro.inicioIntervalo ? DateUtils.formatarHora(registro.inicioIntervalo) : '--:--', 
            colunas[colIndex].x, yPos
          );
          colIndex++;
          
          // Fim do intervalo
          pdf.setTextColor(0, 0, 0); // CORREÇÃO: Garantir cor preta
          pdf.text(
            registro.fimIntervalo ? DateUtils.formatarHora(registro.fimIntervalo) : '--:--', 
            colunas[colIndex].x, yPos
          );
          colIndex++;
        }
        
        // Horas trabalhadas
        pdf.setTextColor(0, 0, 0); // CORREÇÃO: Garantir cor preta
        pdf.text(
          horasTrabalhadas > 0 ? DateUtils.formatarMinutos(horasTrabalhadas) : '0:00h',
          colunas[colIndex].x, yPos
        );
        colIndex++;
        
        // Diferença da meta
        pdf.setTextColor(0, 0, 0); // CORREÇÃO: Manter diferença em preto também
        pdf.text(DateUtils.formatarMinutos(diferenca), colunas[colIndex].x, yPos);
        colIndex++;
        
        // Status - MANTER as cores para o status (verde/vermelho/cinza)
        pdf.setTextColor(statusCor[0], statusCor[1], statusCor[2]);
        // CORREÇÃO: Mantendo o "(Noturno)" com mais espaço na coluna
        pdf.text(status, colunas[colIndex].x, yPos);
        
        yPos += 10;
      });
      
      // ===============================
      // INSIGHTS E OBSERVAÇÕES
      // ===============================
      if (dados.length > 0) {
        const insights = DateUtils.gerarInsights(resumo, estatisticas);
        
        if (insights.length > 0) {
          // Nova página se necessário
          if (yPos > pageHeight - 80) {
            pdf.addPage();
            yPos = margin;
          } else {
            yPos += 20;
          }
          
          pdf.setTextColor(0, 0, 0); // CORREÇÃO: Garantir cor preta
          pdf.setFontSize(14);
          pdf.setFont('helvetica', 'bold');
          pdf.text('INSIGHTS E OBSERVAÇÕES', margin, yPos);
          
          yPos += 15;
          pdf.setFontSize(10);
          pdf.setFont('helvetica', 'normal');
          
          insights.forEach((insight, index) => {
            // CORREÇÃO: Melhor tratamento de caracteres especiais
            const textoLimpo = insight
              .replace(/[^\w\sÀ-ÿ\-\.\,\:\;\!\?\%\(\)]/g, '') // Manter acentos portugueses
              .replace(/Vocêê/g, 'Você') // Corrigir "Vocêê" para "Você"
              .replace(/Voc /g, 'Você ') // Corrigir "Voc " para "Você "
              .replace(/muito/g, 'muito'); // Manter palavras completas
            
            if (yPos > pageHeight - 30) {
              pdf.addPage();
              yPos = margin;
            }
            
            pdf.text(`${index + 1}. ${textoLimpo}`, margin + 5, yPos);
            yPos += 8;
          });
        }
      }
      
      // ===============================
      // LEGENDA E OBSERVAÇÕES FINAIS
      // ===============================
      if (yPos > pageHeight - 100) { // CORREÇÃO: Aumentei ainda mais a margem
        pdf.addPage();
        yPos = margin;
      } else {
        yPos += 20;
      }
      
      pdf.setTextColor(0, 0, 0);
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('LEGENDA', margin, yPos);
      
      yPos += 12;
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      
      const legenda = [
        '(Noturno) - Indica turno noturno (saída no dia seguinte à entrada)',
        '• Horas Extras: Tempo trabalhado acima da jornada configurada',
        '• Horas em Débito: Tempo não trabalhado da jornada esperada',
        '• Saldo Final: Diferença entre extras e débitos do período',
        `• Jornada Configurada: ${(escalaInfo.horasPorDia / 60).toFixed(1)}h por dia`,
        `• Intervalo: ${escalaInfo.temIntervalo ? `${escalaInfo.intervaloMinutos} min` : 'Não aplicável'}`
      ];
      
      legenda.forEach(item => {
        pdf.text(item, margin, yPos);
        yPos += 7;
      });
      
      // ===============================
      // RODAPÉ EM TODAS AS PÁGINAS
      // ===============================
      const totalPages = pdf.internal.getNumberOfPages();
      const dataGeracao = new Date();
      
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        pdf.setTextColor(102, 102, 102); // Cinza
        pdf.setFontSize(8);
        
        // Informações de geração - CORREÇÃO: Posicionamento mais alto
        const textoGeracao = `Relatório gerado em ${dataGeracao.toLocaleDateString('pt-BR')} às ${dataGeracao.toLocaleTimeString('pt-BR')}`;
        pdf.text(textoGeracao, pageWidth / 2, pageHeight - 30, { align: 'center' });
        
        // Informações da escala - CORREÇÃO: Posicionamento mais alto
        pdf.text(`Escala: ${escalaInfo.nome}`, margin, pageHeight - 15);
        
        // Numeração de páginas - CORREÇÃO: Posicionamento mais alto
        pdf.text(`Página ${i} de ${totalPages}`, pageWidth - margin, pageHeight - 15, { align: 'right' });
        
        // Informação sobre turnos noturnos (se houver) - CORREÇÃO: Posicionamento mais alto
        const temTurnosNoturnos = dados.some(r => DateUtils.ehTurnoNoturno(r.entrada, r.saida));
        if (temTurnosNoturnos && i === 1) {
          pdf.text('AVISO: Este relatório contém turnos noturnos', pageWidth / 2, pageHeight - 8, { align: 'center' });
        }
      }
      
      // ===============================
      // SALVAR ARQUIVO
      // ===============================
      const mesNome = MESES[mes].toLowerCase().replace(/[áàâã]/g, 'a').replace(/[éêë]/g, 'e');
      const escalaNome = escalaInfo.nome.toLowerCase()
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
      
      const fileName = `relatorio-horas-${escalaNome}-${mesNome}-${ano}.pdf`;
      
      console.log('💾 Salvando PDF:', fileName);
      pdf.save(fileName);
      
      return true;
      
    } catch (error) {
      console.error('❌ Erro ao gerar PDF:', error);
      return false;
    }
  },
  
  /**
   * Gerar PDF com resumo simples (versão mais leve) - Atualizada
   */
  gerarResumoSimples: async (resumo, mes, ano, escalaAtual) => {
    try {
      const escalaInfo = DateUtils.obterEscalaInfo(escalaAtual);
      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      let yPos = 30;
      
      // Título
      pdf.setTextColor(0, 0, 0); // CORREÇÃO: Garantir cor preta
      pdf.setFontSize(18);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`Resumo de Horas - ${MESES[mes]} ${ano}`, pageWidth / 2, yPos, { align: 'center' });
      
      // Subtítulo com escala
      yPos += 15;
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Escala: ${escalaInfo.nome}`, pageWidth / 2, yPos, { align: 'center' });
      
      yPos += 25;
      pdf.setFontSize(12);
      
      const items = [
        `Dias Trabalhados: ${resumo.diasTrabalhados}/${resumo.diasUteis}`,
        `Horas Trabalhadas: ${DateUtils.formatarMinutos(resumo.horasTrabalhadasTotal)}`,
        `Horas Extras: ${DateUtils.formatarMinutos(resumo.totalExtras)}`,
        `Horas em Débito: ${DateUtils.formatarMinutos(resumo.totalDebito)}`,
        `Saldo Final: ${DateUtils.formatarMinutos(resumo.saldoFinal)}`,
        `Percentual Cumprido: ${resumo.percentualCumprido}%`,
        `Jornada Configurada: ${(escalaInfo.horasPorDia / 60).toFixed(1)}h/dia`,
        `Intervalo: ${escalaInfo.temIntervalo ? `${escalaInfo.intervaloMinutos} min` : 'Não aplicável'}`
      ];
      
      items.forEach(item => {
        pdf.text(item, 30, yPos);
        yPos += 12;
      });
      
      // Rodapé
      pdf.setFontSize(8);
      pdf.setTextColor(128, 128, 128);
      pdf.text(
        `Gerado em ${new Date().toLocaleDateString('pt-BR')}`,
        pageWidth / 2,
        pageHeight - 30, // CORREÇÃO: Mais espaço no rodapé
        { align: 'center' }
      );
      
      const fileName = `resumo-horas-${MESES[mes].toLowerCase()}-${ano}.pdf`;
      pdf.save(fileName);
      return true;
      
    } catch (error) {
      console.error('❌ Erro ao gerar resumo PDF:', error);
      return false;
    }
  }
};