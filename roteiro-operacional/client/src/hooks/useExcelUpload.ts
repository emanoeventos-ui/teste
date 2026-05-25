import { useState } from "react";
import * as XLSX from "xlsx";
import { toast } from "sonner";

interface ClienteData {
  id: number;
  stand: string;
  atendimento: string;
  metragem: number;
  marcacao: string;
  status: string;
  link_projeto?: string;
}

interface EventoData {
  nome: string;
  data_inicial: string;
  data_final: string;
  periodo: string;
  horario: string;
  local: string;
  atendimento_comercial: string;
  cidade: string;
  montagem_inicial: string;
  montagem_final: string;
  montagem_periodo: string;
  montagem_detalhe: string;
  entrada_expositor: string;
  desmontagem_inicial: string;
  desmontagem_final: string;
  desmontagem_periodo: string;
  periodo_operacional: string;
  total_dias_operacional: number;
  site_oficial: string;
  observacoes: string;
}

interface ParsedData {
  evento: EventoData;
  clientes: ClienteData[];
}

export function useExcelUpload() {
  const [isLoading, setIsLoading] = useState(false);

  const parseExcelFile = async (file: File): Promise<ParsedData | null> => {
    return new Promise((resolve) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          if (!data) {
            toast.error("Erro ao ler o arquivo");
            resolve(null);
            return;
          }

          const workbook = XLSX.read(data, { type: "array" });

          // Extrair dados da aba CADASTRO DE CLIENTES GERAL
          const clientesSheet = workbook.Sheets["CADASTRO DE CLIENTES GERAL"];
          if (!clientesSheet) {
            toast.error("Aba 'CADASTRO DE CLIENTES GERAL' não encontrada no Excel");
            resolve(null);
            return;
          }

          const clientesRaw = XLSX.utils.sheet_to_json(clientesSheet, { header: 1 }) as any[];

          // Encontrar o índice da linha de cabeçalho (linha 8 = índice 7)
          let headerRowIndex = -1;
          for (let i = 0; i < clientesRaw.length; i++) {
            const row = clientesRaw[i];
            if (row && row.includes("Nº") && row.includes("Stand")) {
              headerRowIndex = i;
              break;
            }
          }

          if (headerRowIndex === -1) {
            toast.error("Estrutura do Excel não reconhecida. Verifique se contém a coluna 'Nº' e 'Stand'");
            resolve(null);
            return;
          }

          // Extrair cabeçalhos
          const headers = clientesRaw[headerRowIndex];
          const nIndex = headers.indexOf("Nº");
          const standIndex = headers.indexOf("Stand");
          const atendimentoIndex = headers.indexOf("Atendimento");
          const metragemIndex = headers.indexOf("Metragem do Stand");
          const marcacaoIndex = headers.indexOf("Marcação na planta");
          const statusIndex = headers.indexOf("Status");
          const linkIndex = headers.indexOf("LINK DO PROJETO");

          if (nIndex === -1 || standIndex === -1) {
            toast.error("Colunas esperadas não encontradas no Excel");
            resolve(null);
            return;
          }

          // Extrair dados dos clientes
          const clientes: ClienteData[] = [];
          for (let i = headerRowIndex + 1; i < clientesRaw.length; i++) {
            const row = clientesRaw[i];
            if (!row || !row[standIndex]) break; // Parar quando não houver mais dados

            const id = row[nIndex];
            if (!id || typeof id !== "number") continue; // Pular linhas sem ID

            const cliente: ClienteData = {
              id: id,
              stand: String(row[standIndex] || ""),
              atendimento: String(row[atendimentoIndex] || ""),
              metragem: parseFloat(row[metragemIndex]) || 0,
              marcacao: String(row[marcacaoIndex] || ""),
              status: String(row[statusIndex] || "EM NEGOCIAÇÃO"),
              link_projeto: row[linkIndex] ? String(row[linkIndex]) : undefined,
            };

            clientes.push(cliente);
          }

          if (clientes.length === 0) {
            toast.error("Nenhum cliente encontrado no Excel");
            resolve(null);
            return;
          }

          // Tentar extrair dados do evento da aba CADASTRO DO EVENTO
          let evento: EventoData = {
            nome: "Evento Importado",
            data_inicial: new Date().toISOString().split("T")[0],
            data_final: new Date().toISOString().split("T")[0],
            periodo: "Data não definida",
            horario: "Horário não definido",
            local: "Local não definido",
            atendimento_comercial: "Não definido",
            cidade: "Cidade não definida",
            montagem_inicial: new Date().toISOString().split("T")[0],
            montagem_final: new Date().toISOString().split("T")[0],
            montagem_periodo: "Período não definido",
            montagem_detalhe: "Detalhes não disponíveis",
            entrada_expositor: "Data não definida",
            desmontagem_inicial: new Date().toISOString().split("T")[0],
            desmontagem_final: new Date().toISOString().split("T")[0],
            desmontagem_periodo: "Período não definido",
            periodo_operacional: "Período não definido",
            total_dias_operacional: 0,
            site_oficial: "www.evento.com",
            observacoes: "Sem observações",
          };

          try {
            const eventoSheet = workbook.Sheets["CADASTRO DO EVENTO"];
            if (eventoSheet) {
              const eventoRaw = XLSX.utils.sheet_to_json(eventoSheet, { header: 1 }) as any[];

              // Procurar pelos dados do evento
              for (let i = 0; i < eventoRaw.length; i++) {
                const row = eventoRaw[i];
                if (!row) continue;

                const label = String(row[1] || "").toLowerCase();
                const value = row[2];

                if (label.includes("evento")) evento.nome = String(value || evento.nome);
                if (label.includes("horário")) evento.horario = String(value || evento.horario);
                if (label.includes("local")) evento.local = String(value || evento.local);
                if (label.includes("cidade")) evento.cidade = String(value || evento.cidade);
                if (label.includes("atendimento comercial")) evento.atendimento_comercial = String(value || evento.atendimento_comercial);
              }
            }
          } catch (error) {
            console.warn("Não foi possível extrair dados do evento:", error);
          }

          toast.success(`✅ ${clientes.length} clientes importados com sucesso!`);

          resolve({
            evento,
            clientes,
          });
        } catch (error) {
          console.error("Erro ao processar Excel:", error);
          toast.error("Erro ao processar o arquivo Excel. Verifique o formato.");
          resolve(null);
        }
      };

      reader.onerror = () => {
        toast.error("Erro ao ler o arquivo");
        resolve(null);
      };

      reader.readAsArrayBuffer(file);
    });
  };

  const handleFileUpload = async (
    file: File,
    onSuccess: (data: ParsedData) => void
  ) => {
    if (!file) return;

    // Validar tipo de arquivo
    if (!file.name.endsWith(".xlsx") && !file.name.endsWith(".xls")) {
      toast.error("Por favor, selecione um arquivo Excel (.xlsx ou .xls)");
      return;
    }

    // Validar tamanho (máximo 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Arquivo muito grande. Máximo permitido: 10MB");
      return;
    }

    setIsLoading(true);
    try {
      const parsedData = await parseExcelFile(file);
      if (parsedData) {
        onSuccess(parsedData);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return { handleFileUpload, isLoading };
}
