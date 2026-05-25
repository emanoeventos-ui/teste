import { useState, useRef } from "react";
import { Upload, FileUp, AlertCircle, CheckCircle2, Loader2, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useExcelUpload } from "@/hooks/useExcelUpload";

interface ExcelUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDataLoaded: (data: any) => void;
}

export function ExcelUploadDialog({
  open,
  onOpenChange,
  onDataLoaded,
}: ExcelUploadDialogProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { handleFileUpload, isLoading } = useExcelUpload();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    await handleFileUpload(selectedFile, (data) => {
      onDataLoaded(data);
      setSelectedFile(null);
      onOpenChange(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    });
  };

  const handleClose = () => {
    setSelectedFile(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="bg-[#0e162b] border-slate-800 max-w-md">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <FileUp className="h-5 w-5 text-emerald-400" />
            Importar Dados do Excel
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-xs">
            Carregue um arquivo Excel com a estrutura esperada para atualizar os dados do dashboard
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* INSTRUÇÕES */}
          <div className="bg-slate-900/40 p-3 rounded border border-slate-800 space-y-2">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Estrutura Esperada:
            </h4>
            <ul className="text-[11px] text-slate-400 space-y-1 list-disc list-inside">
              <li>Aba: <span className="text-emerald-400 font-mono">"CADASTRO DE CLIENTES GERAL"</span></li>
              <li>Colunas: Nº, Stand, Atendimento, Metragem do Stand, Marcação na planta, Status, LINK DO PROJETO</li>
              <li>Formato: .xlsx ou .xls</li>
              <li>Tamanho máximo: 10MB</li>
            </ul>
          </div>

          {/* UPLOAD AREA */}
          <div
            className="border-2 border-dashed border-slate-700 hover:border-emerald-500 rounded-lg p-6 text-center cursor-pointer transition-colors bg-slate-950/50 hover:bg-slate-950"
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileSelect}
              disabled={isLoading}
              className="hidden"
            />

            {selectedFile ? (
              <div className="space-y-2">
                <CheckCircle2 className="h-8 w-8 text-emerald-400 mx-auto" />
                <p className="text-sm font-semibold text-emerald-400">{selectedFile.name}</p>
                <p className="text-xs text-slate-400">
                  {(selectedFile.size / 1024).toFixed(2)} KB
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <Upload className="h-8 w-8 text-slate-500 mx-auto" />
                <p className="text-sm font-semibold text-slate-300">
                  Clique para selecionar ou arraste um arquivo
                </p>
                <p className="text-xs text-slate-500">
                  Arquivo Excel (.xlsx ou .xls)
                </p>
              </div>
            )}
          </div>

          {/* AVISO */}
          <div className="bg-amber-500/5 border border-amber-500/20 p-3 rounded flex gap-2 text-xs">
            <AlertCircle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
            <p className="text-amber-300">
              Os dados atuais serão substituídos pelos dados do arquivo importado.
            </p>
          </div>

          {/* BOTÕES */}
          <div className="flex gap-2 justify-end pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleClose}
              disabled={isLoading}
              className="border-slate-800 text-slate-300 hover:bg-slate-900"
            >
              Cancelar
            </Button>
            <Button
              size="sm"
              onClick={handleUpload}
              disabled={!selectedFile || isLoading}
              className="bg-emerald-500 hover:bg-emerald-600 text-black font-semibold"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processando...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Importar
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
