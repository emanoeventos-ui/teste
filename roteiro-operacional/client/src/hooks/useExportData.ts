import { toast } from "sonner";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Html2PdfOptions = any;

interface ExportOptions {
  filename: string;
  data: any[];
  columns: { key: string; label: string }[];
}

export function useExportData() {
  
  // Exportar para CSV
  const exportToCSV = ({ filename, data, columns }: ExportOptions) => {
    try {
      // Criar header do CSV
      const headers = columns.map(col => `"${col.label}"`).join(",");
      
      // Criar linhas do CSV
      const rows = data.map(item =>
        columns
          .map(col => {
            const value = item[col.key];
            // Escapar aspas duplas e envolver em aspas se contiver vírgula ou quebra de linha
            const stringValue = String(value || "").replace(/"/g, '""');
            return `"${stringValue}"`;
          })
          .join(",")
      );

      // Combinar header e rows
      const csv = [headers, ...rows].join("\n");

      // Criar blob e download
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      
      link.setAttribute("href", url);
      link.setAttribute("download", `${filename}.csv`);
      link.style.visibility = "hidden";
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success(`Arquivo '${filename}.csv' exportado com sucesso!`);
    } catch (error) {
      console.error("Erro ao exportar CSV:", error);
      toast.error("Erro ao exportar para CSV");
    }
  };

  // Exportar para PDF (usando HTML2PDF)
  const exportToPDF = async ({ filename, data, columns }: ExportOptions) => {
    try {
      // Importar html2pdf dinamicamente
      const html2pdf = (await import("html2pdf.js")).default;

      // Criar HTML da tabela
      const tableHTML = `
        <html>
          <head>
            <meta charset="UTF-8">
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              h1 { font-size: 18px; margin-bottom: 20px; color: #333; }
              table { width: 100%; border-collapse: collapse; margin-top: 10px; }
              th { 
                background-color: #0e162b; 
                color: white; 
                padding: 10px; 
                text-align: left; 
                font-weight: bold;
                border: 1px solid #ddd;
              }
              td { 
                padding: 8px; 
                border: 1px solid #ddd;
                font-size: 11px;
              }
              tr:nth-child(even) { background-color: #f9f9f9; }
              tr:hover { background-color: #f0f0f0; }
            </style>
          </head>
          <body>
            <h1>Painel de Clientes - Armazém de Stands</h1>
            <p style="font-size: 12px; color: #666; margin-bottom: 15px;">
              Exportado em: ${new Date().toLocaleString("pt-BR")}
            </p>
            <table>
              <thead>
                <tr>
                  ${columns.map(col => `<th>${col.label}</th>`).join("")}
                </tr>
              </thead>
              <tbody>
                ${data
                  .map(
                    item => `
                  <tr>
                    ${columns.map(col => `<td>${item[col.key] || "-"}</td>`).join("")}
                  </tr>
                `
                  )
                  .join("")}
              </tbody>
            </table>
          </body>
        </html>
      `;

      const element = document.createElement("div");
      element.innerHTML = tableHTML;

      const options = {
        margin: 10,
        filename: `${filename}.pdf`,
        image: { type: "jpeg" as const, quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { orientation: "landscape" as const, unit: "mm" as const, format: "a4" },
      };

      html2pdf().set(options).from(element).save();

      toast.success(`Arquivo '${filename}.pdf' exportado com sucesso!`);
    } catch (error) {
      console.error("Erro ao exportar PDF:", error);
      toast.error("Erro ao exportar para PDF. Tente novamente.");
    }
  };

  return { exportToCSV, exportToPDF };
}
