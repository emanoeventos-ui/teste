import { useState, useMemo } from "react";
import { 
  Calendar, Clock, MapPin, Phone, Users, CheckCircle2, AlertTriangle, 
  Search, FileText, LayoutDashboard, ListTodo, ClipboardList, Info, 
  CheckSquare, ShieldAlert, BarChart3, ArrowUpRight, CheckSquare2, Loader2,
  Menu, X, Building, ChevronRight, ExternalLink, Download, FileJson, FileText as FileTextIcon,
  Upload as UploadIcon, RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Streamdown } from "streamdown";
import { useExportData } from "@/hooks/useExportData";
import { ExcelUploadDialog } from "@/components/ExcelUploadDialog";

// Importando os dados estruturados do JSON
import dadosInicial from "../data/evento_dados.json";

export default function Home() {
  const [activeTab, setActiveTab] = useState("visao");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("TODOS");
  const [checklistFilter, setChecklistFilter] = useState("TODOS");
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [dados, setDados] = useState(dadosInicial);
  const { exportToCSV, exportToPDF } = useExportData();

  // Handler para atualizar dados após upload
  const handleDataLoaded = (newData: any) => {
    setDados(newData);
  };

  // Estatísticas de Clientes
  const stats = useMemo(() => {
    const totalStands = dados.clientes.length;
    const aprovados = dados.clientes.filter(c => c.status === "APROVADO").length;
    const emNegociacao = dados.clientes.filter(c => c.status === "EM NEGOCIAÇÃO").length;
    const totalMetragem = dados.clientes.reduce((acc, curr) => acc + curr.metragem, 0);
    const metragemAprovada = dados.clientes
      .filter(c => c.status === "APROVADO")
      .reduce((acc, curr) => acc + curr.metragem, 0);

    return {
      totalStands,
      aprovados,
      emNegociacao,
      totalMetragem,
      metragemAprovada,
      percentAprovados: Math.round((aprovados / totalStands) * 100),
      percentMetragemAprovada: Math.round((metragemAprovada / totalMetragem) * 100)
    };
  }, []);

  // Estatísticas do Checklist
  const checklistStats = useMemo(() => {
    const total = dados.checklist_operacional.length;
    const concluido = dados.checklist_operacional.filter(t => t.status === "CONCLUÍDO").length;
    const emAndamento = dados.checklist_operacional.filter(t => t.status === "EM ANDAMENTO").length;
    const pendente = dados.checklist_operacional.filter(t => t.status === "PENDENTE").length;

    return {
      total,
      concluido,
      emAndamento,
      pendente,
      percentConcluido: Math.round((concluido / total) * 100)
    };
  }, []);

  // Filtragem de Clientes
  const filteredClientes = useMemo(() => {
    return dados.clientes.filter(c => {
      const matchesSearch = c.stand.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            c.marcacao.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === "TODOS" || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [searchTerm, statusFilter]);

  // Filtragem do Checklist
  const filteredChecklist = useMemo(() => {
    return dados.checklist_operacional.filter(t => {
      const matchesFilter = checklistFilter === "TODOS" || t.status === checklistFilter;
      return matchesFilter;
    });
  }, [checklistFilter]);

  return (
    <div className="min-h-screen bg-[#0a0f1d] text-slate-100 font-sans selection:bg-emerald-500 selection:text-black">
      
      {/* HEADER PRINCIPAL */}
      <header className="border-b border-slate-800/80 bg-[#0e162b]/90 backdrop-blur sticky top-0 z-50 px-4 py-4 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-emerald-500 flex items-center justify-center font-bold text-black text-xl shadow-lg shadow-emerald-500/20">
              AS
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
                Armazém de Stands <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-normal">Operacional</span>
              </h1>
              <p className="text-xs text-slate-400">Roteiro & Monitoramento Executivo de Atividades</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 self-end md:self-auto">
            <button
              onClick={() => setUploadDialogOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded font-medium bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 transition-all hover:border-blue-500/40"
              title="Importar dados do Excel"
            >
              <UploadIcon className="h-3.5 w-3.5" /> Importar Excel
            </button>
            <div className="text-right hidden sm:block">
              <span className="text-xs text-slate-400 block">Status Geral do Evento</span>
              <span className="text-sm font-semibold text-emerald-400 flex items-center gap-1 justify-end">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span> Planejamento / Montagem
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* HERO BANNER - CAPA DO EVENTO */}
      <section className="relative overflow-hidden border-b border-slate-800 bg-[#0e162b] py-12 md:py-16 px-4 md:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.08),transparent_45%)]" />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid md:grid-cols-3 gap-8 items-center">
            
            <div className="md:col-span-2 space-y-4">
              <Badge className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 px-3 py-1 text-xs uppercase tracking-wider font-semibold">
                Relatório de Atividades
              </Badge>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-none">
                {dados.evento.nome}
              </h2>
              <p className="text-slate-400 text-sm max-w-2xl leading-relaxed">
                Roteiro Operacional detalhado cobrindo as fases de planejamento, montagem básica, montagem especial, operação e desmontagem da estrutura de stands da feira.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                <div className="flex items-center gap-3 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                  <Calendar className="h-5 w-5 text-emerald-400 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase font-bold">Período</span>
                    <span className="text-xs font-semibold text-slate-200">{dados.evento.periodo}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                  <Clock className="h-5 w-5 text-emerald-400 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase font-bold">Horário</span>
                    <span className="text-xs font-semibold text-slate-200">{dados.evento.horario}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                  <MapPin className="h-5 w-5 text-emerald-400 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase font-bold">Local</span>
                    <span className="text-xs font-semibold text-slate-200">{dados.evento.cidade}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* CARD METRICAS DE CABEÇALHO */}
            <div className="bg-[#121c38] p-6 rounded-xl border border-slate-700/50 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-700 pb-2">Visão Executiva</h3>
              
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Stands Aprovados</span>
                    <span className="font-semibold text-emerald-400">{stats.aprovados} / {stats.totalStands} ({stats.percentAprovados}%)</span>
                  </div>
                  <Progress value={stats.percentAprovados} className="h-1.5 bg-slate-800" />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Área Montada Aprovada</span>
                    <span className="font-semibold text-emerald-400">{stats.metragemAprovada}m² / {stats.totalMetragem}m² ({stats.percentMetragemAprovada}%)</span>
                  </div>
                  <Progress value={stats.percentMetragemAprovada} className="h-1.5 bg-slate-800" />
                </div>

                <div className="pt-2 flex justify-between items-center text-xs border-t border-slate-800">
                  <span className="text-slate-400">Duração Operação</span>
                  <span className="font-semibold text-white">{dados.evento.total_dias_operacional} dias</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* CONTEÚDO PRINCIPAL - TABS */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          
          <div className="flex justify-between items-center border-b border-slate-800 pb-4 overflow-x-auto">
            <TabsList className="bg-slate-950/80 border border-slate-800 p-1">
              <TabsTrigger value="visao" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-black text-slate-300">
                <LayoutDashboard className="h-4 w-4 mr-2" /> Visão Operacional
              </TabsTrigger>
              <TabsTrigger value="clientes" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-black text-slate-300">
                <Building className="h-4 w-4 mr-2" /> Painel de Clientes ({dados.clientes.length})
              </TabsTrigger>
              <TabsTrigger value="checklist" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-black text-slate-300">
                <ListTodo className="h-4 w-4 mr-2" /> Checklist Administrativo ({checklistStats.percentConcluido}% OK)
              </TabsTrigger>
              <TabsTrigger value="contatos" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-black text-slate-300">
                <Users className="h-4 w-4 mr-2" /> Contatos & RACI
              </TabsTrigger>
            </TabsList>
          </div>

          {/* ABA 1: VISÃO OPERACIONAL */}
          <TabsContent value="visao" className="space-y-8">
            <div className="grid md:grid-cols-3 gap-6">
              
              {/* CARD DETALHES DE MONTAGEM */}
              <Card className="bg-[#0e162b] border-slate-800">
                <CardHeader className="border-b border-slate-800 pb-4">
                  <CardTitle className="text-white text-base flex items-center gap-2">
                    <span className="p-1.5 rounded bg-blue-500/10 text-blue-400"><ClipboardList className="h-4 w-4" /></span>
                    Fase de Montagem
                  </CardTitle>
                  <CardDescription className="text-slate-400 text-xs">Período: {dados.evento.montagem_periodo}</CardDescription>
                </CardHeader>
                <CardContent className="pt-4 space-y-4 text-sm">
                  <div className="bg-slate-900/40 p-3 rounded border border-slate-800">
                    <span className="text-[10px] text-slate-500 block uppercase font-bold mb-1">Detalhamento Técnico</span>
                    <p className="text-slate-300 text-xs whitespace-pre-line leading-relaxed">{dados.evento.montagem_detalhe}</p>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Início Montagem</span>
                    <span className="font-semibold text-slate-200">02/06/2026</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Fim Montagem</span>
                    <span className="font-semibold text-slate-200">03/07/2026</span>
                  </div>
                </CardContent>
              </Card>

              {/* CARD ENTRADA DO EXPOSITOR */}
              <Card className="bg-[#0e162b] border-slate-800">
                <CardHeader className="border-b border-slate-800 pb-4">
                  <CardTitle className="text-white text-base flex items-center gap-2">
                    <span className="p-1.5 rounded bg-amber-500/10 text-amber-400"><Users className="h-4 w-4" /></span>
                    Entrada do Expositor
                  </CardTitle>
                  <CardDescription className="text-slate-400 text-xs">Liberação para organização interna</CardDescription>
                </CardHeader>
                <CardContent className="pt-4 space-y-4 text-sm">
                  <div className="bg-slate-900/40 p-3 rounded border border-slate-800">
                    <span className="text-[10px] text-slate-500 block uppercase font-bold mb-1">Janela de Acesso</span>
                    <p className="text-slate-300 text-xs leading-relaxed">{dados.evento.entrada_expositor}</p>
                  </div>
                  <p className="text-slate-400 text-xs leading-relaxed">
                    Período crítico onde os expositores têm acesso aos seus respectivos stands para montagem de vitrines, abastecimento de produtos e decoração interna.
                  </p>
                </CardContent>
              </Card>

              {/* CARD DESMONTAGEM */}
              <Card className="bg-[#0e162b] border-slate-800">
                <CardHeader className="border-b border-slate-800 pb-4">
                  <CardTitle className="text-white text-base flex items-center gap-2">
                    <span className="p-1.5 rounded bg-rose-500/10 text-rose-400"><AlertTriangle className="h-4 w-4" /></span>
                    Fase de Desmontagem
                  </CardTitle>
                  <CardDescription className="text-slate-400 text-xs">Desmobilização e Limpeza</CardDescription>
                </CardHeader>
                <CardContent className="pt-4 space-y-4 text-sm">
                  <div className="bg-slate-900/40 p-3 rounded border border-slate-800">
                    <span className="text-[10px] text-slate-500 block uppercase font-bold mb-1">Cronograma de Retirada</span>
                    <p className="text-slate-300 text-xs whitespace-pre-line leading-relaxed">{dados.evento.desmontagem_periodo}</p>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Data Final</span>
                    <span className="font-semibold text-rose-400">13/07/2026</span>
                  </div>
                </CardContent>
              </Card>

            </div>

            {/* SEÇÃO INFORMAÇÕES LOGÍSTICAS & MAPA */}
            <div className="grid md:grid-cols-3 gap-6">
              
              <div className="md:col-span-2 space-y-6">
                <Card className="bg-[#0e162b] border-slate-800">
                  <CardHeader className="border-b border-slate-800">
                    <CardTitle className="text-white text-base flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-emerald-400" /> Localização & Logística de Acesso
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between bg-slate-900/40 p-4 rounded border border-slate-800">
                      <div>
                        <h4 className="font-bold text-white text-sm">Pavilhão USIPA</h4>
                        <p className="text-slate-400 text-xs mt-1">{dados.evento.local}</p>
                      </div>
                      <a 
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(dados.evento.local)}`}
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 shrink-0 bg-emerald-500/5 hover:bg-emerald-500/10 px-3 py-2 rounded border border-emerald-500/10 transition-all"
                      >
                        Ver no Google Maps <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>

                    <div className="bg-amber-500/5 border border-amber-500/10 p-4 rounded text-xs space-y-2">
                      <div className="flex items-center gap-2 text-amber-400 font-bold uppercase tracking-wider">
                        <ShieldAlert className="h-4 w-4" /> Diretrizes de Desmontagem & Penalidades
                      </div>
                      <p className="text-slate-300 leading-relaxed">
                        {dados.evento.observacoes}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* CARD RESUMO OPERACIONAL */}
              <Card className="bg-[#0e162b] border-slate-800">
                <CardHeader className="border-b border-slate-800">
                  <CardTitle className="text-white text-base flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-emerald-400" /> Status da Operação
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-5">
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Checklist Operacional</span>
                      <span className="text-emerald-400 font-bold">{checklistStats.percentConcluido}% OK</span>
                    </div>
                    <Progress value={checklistStats.percentConcluido} className="h-2 bg-slate-800" />
                    <div className="flex justify-between text-[10px] text-slate-500">
                      <span>{checklistStats.concluido} concluídas</span>
                      <span>{checklistStats.emAndamento} em andamento</span>
                    </div>
                  </div>

                  <div className="border-t border-slate-800/80 pt-4 space-y-3">
                    <span className="text-[10px] text-slate-500 block uppercase font-bold">Fases Atuais</span>
                    
                    <div className="flex items-center justify-between text-xs bg-slate-900/30 p-2 rounded border border-slate-800/50">
                      <span className="text-slate-300 font-medium">1. Gestão Inicial</span>
                      <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px]">90% OK</Badge>
                    </div>

                    <div className="flex items-center justify-between text-xs bg-slate-900/30 p-2 rounded border border-slate-800/50">
                      <span className="text-slate-300 font-medium">2. Painel Informativo</span>
                      <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px]">100% OK</Badge>
                    </div>

                    <div className="flex items-center justify-between text-xs bg-slate-900/30 p-2 rounded border border-slate-800/50">
                      <span className="text-slate-300 font-medium">3. Operação Pavilhão</span>
                      <Badge className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px]">Em Espera</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

            </div>
          </TabsContent>

          {/* ABA 2: PAINEL DE CLIENTES */}
          <TabsContent value="clientes" className="space-y-6">
            
            {/* FILTROS E PESQUISA */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center bg-[#0e162b] p-4 rounded-xl border border-slate-800">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <Input 
                  placeholder="Pesquisar por Stand ou Localização..." 
                  className="pl-10 bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:ring-emerald-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-slate-400">Filtrar Status:</span>
                <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
                  <button 
                    onClick={() => setStatusFilter("TODOS")}
                    className={`px-3 py-1 text-xs rounded font-medium transition-all ${statusFilter === "TODOS" ? "bg-emerald-500 text-black" : "text-slate-400 hover:text-slate-200"}`}
                  >
                    Todos
                  </button>
                  <button 
                    onClick={() => setStatusFilter("APROVADO")}
                    className={`px-3 py-1 text-xs rounded font-medium transition-all ${statusFilter === "APROVADO" ? "bg-emerald-500 text-black" : "text-slate-400 hover:text-slate-200"}`}
                  >
                    Aprovados
                  </button>
                  <button 
                    onClick={() => setStatusFilter("EM NEGOCIAÇÃO")}
                    className={`px-3 py-1 text-xs rounded font-medium transition-all ${statusFilter === "EM NEGOCIAÇÃO" ? "bg-emerald-500 text-black" : "text-slate-400 hover:text-slate-200"}`}
                  >
                    Em Negociação
                  </button>
                </div>
              </div>

              {/* BOTÕES DE EXPORTAÇÃO */}
              <div className="flex items-center gap-2 border-l border-slate-700 pl-4">
                <span className="text-xs text-slate-400 hidden sm:inline">Exportar:</span>
                <button
                  onClick={() => exportToCSV({
                    filename: `painel_clientes_${new Date().toISOString().split('T')[0]}`,
                    data: filteredClientes,
                    columns: [
                      { key: "id", label: "Nº" },
                      { key: "stand", label: "Stand" },
                      { key: "atendimento", label: "Atendimento" },
                      { key: "metragem", label: "Metragem (m²)" },
                      { key: "marcacao", label: "Localização" },
                      { key: "status", label: "Status" }
                    ]
                  })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded font-medium bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 transition-all hover:border-blue-500/40"
                  title="Exportar para CSV"
                >
                  <FileJson className="h-3.5 w-3.5" /> CSV
                </button>
                <button
                  onClick={() => exportToPDF({
                    filename: `painel_clientes_${new Date().toISOString().split('T')[0]}`,
                    data: filteredClientes,
                    columns: [
                      { key: "id", label: "Nº" },
                      { key: "stand", label: "Stand" },
                      { key: "atendimento", label: "Atendimento" },
                      { key: "metragem", label: "Metragem (m²)" },
                      { key: "marcacao", label: "Localização" },
                      { key: "status", label: "Status" }
                    ]
                  })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded font-medium bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-all hover:border-red-500/40"
                  title="Exportar para PDF"
                >
                  <FileTextIcon className="h-3.5 w-3.5" /> PDF
                </button>
              </div>
            </div>

            {/* TABELA DE CLIENTES */}
            <Card className="bg-[#0e162b] border-slate-800 overflow-hidden">
              <CardHeader className="border-b border-slate-800 px-6 py-4">
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-white text-base">Controle de Stands e Projetos</CardTitle>
                    <CardDescription className="text-slate-400 text-xs">Lista completa dos expositores atendidos e status do projeto de engenharia/arquitetura</CardDescription>
                  </div>
                  <Badge className="bg-slate-900 border-slate-800 text-slate-300">
                    {filteredClientes.length} registros exibidos
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-slate-900/60 border-b border-slate-800">
                      <TableRow>
                        <TableHead className="text-slate-400 text-xs font-bold uppercase py-3 px-6 w-16">Nº</TableHead>
                        <TableHead className="text-slate-400 text-xs font-bold uppercase py-3 px-6">Stand / Expositor</TableHead>
                        <TableHead className="text-slate-400 text-xs font-bold uppercase py-3 px-6">Atendimento</TableHead>
                        <TableHead className="text-slate-400 text-xs font-bold uppercase py-3 px-6 text-right">Metragem</TableHead>
                        <TableHead className="text-slate-400 text-xs font-bold uppercase py-3 px-6">Localização</TableHead>
                        <TableHead className="text-slate-400 text-xs font-bold uppercase py-3 px-6">Status</TableHead>
                        <TableHead className="text-slate-400 text-xs font-bold uppercase py-3 px-6 text-right">Projeto</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredClientes.map((c, idx) => (
                        <TableRow key={c.id} className="border-b border-slate-800/60 hover:bg-slate-900/30 transition-colors">
                          <TableCell className="text-slate-500 font-mono text-xs px-6 py-3">{idx + 1}</TableCell>
                          <TableCell className="font-semibold text-white px-6 py-3">{c.stand}</TableCell>
                          <TableCell className="text-slate-300 text-xs px-6 py-3">{c.atendimento}</TableCell>
                          <TableCell className="text-slate-300 font-mono text-xs px-6 py-3 text-right">{c.metragem} m²</TableCell>
                          <TableCell className="px-6 py-3">
                            <Badge className="bg-slate-950 border-slate-800 text-slate-400 text-[10px] font-mono">
                              {c.marcacao}
                            </Badge>
                          </TableCell>
                          <TableCell className="px-6 py-3">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              c.status === "APROVADO" 
                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                                : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                            }`}>
                              <span className={`h-1.5 w-1.5 rounded-full ${c.status === "APROVADO" ? "bg-emerald-400" : "bg-amber-400"}`}></span>
                              {c.status}
                            </span>
                          </TableCell>
                          <TableCell className="px-6 py-3 text-right">
                            {c.link_projeto ? (
                              <a 
                                href={c.link_projeto} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 font-semibold bg-emerald-500/5 hover:bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/10 transition-all"
                              >
                                Ver Projeto <ExternalLink className="h-3 w-3" />
                              </a>
                            ) : (
                              <span className="text-slate-600 text-xs italic">Não disponível</span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

          </TabsContent>

          {/* ABA 3: CHECKLIST ADMINISTRATIVO */}
          <TabsContent value="checklist" className="space-y-6">
            
            {/* ESTATISTICAS DE TAREFAS */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="bg-[#0e162b] p-4 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-500 block uppercase font-bold">Total de Tarefas</span>
                <span className="text-2xl font-extrabold text-white mt-1 block">{checklistStats.total}</span>
              </div>
              <div className="bg-[#0e162b] p-4 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-500 block uppercase font-bold text-emerald-400">Concluídas</span>
                <span className="text-2xl font-extrabold text-emerald-400 mt-1 block">{checklistStats.concluido}</span>
              </div>
              <div className="bg-[#0e162b] p-4 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-500 block uppercase font-bold text-amber-400">Em Andamento</span>
                <span className="text-2xl font-extrabold text-amber-400 mt-1 block">{checklistStats.emAndamento}</span>
              </div>
              <div className="bg-[#0e162b] p-4 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-500 block uppercase font-bold text-slate-400">Pendente</span>
                <span className="text-2xl font-extrabold text-slate-300 mt-1 block">{checklistStats.pendente}</span>
              </div>
            </div>

            {/* FILTRAGEM DO CHECKLIST */}
            <div className="flex justify-between items-center bg-[#0e162b] p-4 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-400 font-semibold">Filtrar por Status:</span>
              <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
                <button 
                  onClick={() => setChecklistFilter("TODOS")}
                  className={`px-3 py-1 text-xs rounded font-medium transition-all ${checklistFilter === "TODOS" ? "bg-emerald-500 text-black" : "text-slate-400 hover:text-slate-200"}`}
                >
                  Todos
                </button>
                <button 
                  onClick={() => setChecklistFilter("CONCLUÍDO")}
                  className={`px-3 py-1 text-xs rounded font-medium transition-all ${checklistFilter === "CONCLUÍDO" ? "bg-emerald-500 text-black" : "text-slate-400 hover:text-slate-200"}`}
                >
                  Concluídos
                </button>
                <button 
                  onClick={() => setChecklistFilter("EM ANDAMENTO")}
                  className={`px-3 py-1 text-xs rounded font-medium transition-all ${checklistFilter === "EM ANDAMENTO" ? "bg-emerald-500 text-black" : "text-slate-400 hover:text-slate-200"}`}
                >
                  Em Andamento
                </button>
                <button 
                  onClick={() => setChecklistFilter("PENDENTE")}
                  className={`px-3 py-1 text-xs rounded font-medium transition-all ${checklistFilter === "PENDENTE" ? "bg-emerald-500 text-black" : "text-slate-400 hover:text-slate-200"}`}
                >
                  Pendentes
                </button>
              </div>
            </div>

            {/* TABELA DO CHECKLIST */}
            <Card className="bg-[#0e162b] border-slate-800 overflow-hidden">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-slate-900/60 border-b border-slate-800">
                      <TableRow>
                        <TableHead className="text-slate-400 text-xs font-bold uppercase py-3 px-6">Fase / Atividade</TableHead>
                        <TableHead className="text-slate-400 text-xs font-bold uppercase py-3 px-6">Detalhamento</TableHead>
                        <TableHead className="text-slate-400 text-xs font-bold uppercase py-3 px-6">Responsável</TableHead>
                        <TableHead className="text-slate-400 text-xs font-bold uppercase py-3 px-6">Prazo</TableHead>
                        <TableHead className="text-slate-400 text-xs font-bold uppercase py-3 px-6">Prioridade</TableHead>
                        <TableHead className="text-slate-400 text-xs font-bold uppercase py-3 px-6 text-right">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredChecklist.map((t, idx) => (
                        <TableRow key={idx} className="border-b border-slate-800/60 hover:bg-slate-900/30 transition-colors">
                          <TableCell className="px-6 py-4">
                            <span className="text-[10px] text-emerald-400 block font-bold uppercase tracking-wider mb-0.5">{t.fase}</span>
                            <span className="font-semibold text-white text-sm">{t.atividade}</span>
                          </TableCell>
                          <TableCell className="text-slate-300 text-xs px-6 py-4 max-w-xs leading-relaxed">{t.detalhamento}</TableCell>
                          <TableCell className="text-slate-300 text-xs px-6 py-4 font-medium">{t.responsavel}</TableCell>
                          <TableCell className="text-slate-400 text-xs px-6 py-4 font-mono">{t.prazo}</TableCell>
                          <TableCell className="px-6 py-4">
                            <Badge className={`text-[10px] font-bold ${
                              t.prioridade === "Alta" 
                                ? "bg-rose-500/10 text-rose-400 border-rose-500/20" 
                                : "bg-slate-800 text-slate-300 border-slate-700"
                            }`}>
                              {t.prioridade}
                            </Badge>
                          </TableCell>
                          <TableCell className="px-6 py-4 text-right">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              t.status === "CONCLUÍDO" 
                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                                : t.status === "EM ANDAMENTO"
                                ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                                : "bg-slate-800 text-slate-400 border-slate-700"
                            }`}>
                              {t.status}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

          </TabsContent>

          {/* ABA 4: CONTATOS & RACI */}
          <TabsContent value="contatos" className="space-y-8">
            
            {/* TABELA DE CONTATOS */}
            <Card className="bg-[#0e162b] border-slate-800 overflow-hidden">
              <CardHeader className="border-b border-slate-800 px-6 py-4">
                <CardTitle className="text-white text-base">Equipe Responsável & Contatos-Chave</CardTitle>
                <CardDescription className="text-slate-400 text-xs">Canais diretos de comunicação com os responsáveis operacionais, comerciais e financeiros</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-slate-900/60 border-b border-slate-800">
                      <TableRow>
                        <TableHead className="text-slate-400 text-xs font-bold uppercase py-3 px-6">Nome</TableHead>
                        <TableHead className="text-slate-400 text-xs font-bold uppercase py-3 px-6">Função / Setor</TableHead>
                        <TableHead className="text-slate-400 text-xs font-bold uppercase py-3 px-6">Telefone / WhatsApp</TableHead>
                        <TableHead className="text-slate-400 text-xs font-bold uppercase py-3 px-6 text-right">Ação</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {dados.responsaveis.map((r, idx) => (
                        <TableRow key={idx} className="border-b border-slate-800/60 hover:bg-slate-900/30 transition-colors">
                          <TableCell className="font-semibold text-white px-6 py-4 flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-slate-300 text-xs">
                              {r.nome.substring(0, 2).toUpperCase()}
                            </div>
                            {r.nome}
                          </TableCell>
                          <TableCell className="px-6 py-4">
                            <Badge className="bg-slate-950 border-slate-800 text-slate-300 text-[10px] font-medium">
                              {r.funcao}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-slate-300 font-mono text-xs px-6 py-4">{r.telefone}</TableCell>
                          <TableCell className="px-6 py-4 text-right">
                            <a 
                              href={`https://wa.me/55${r.telefone.replace(/\D/g, "")}`} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 font-semibold bg-emerald-500/5 hover:bg-emerald-500/10 px-3 py-1.5 rounded border border-emerald-500/10 transition-all"
                            >
                              Enviar Mensagem <Phone className="h-3 w-3" />
                            </a>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* MATRIZ RACI EXPLICATIVA */}
            <Card className="bg-[#0e162b] border-slate-800">
              <CardHeader className="border-b border-slate-800">
                <CardTitle className="text-white text-base flex items-center gap-2">
                  <Info className="h-5 w-5 text-emerald-400" /> Matriz de Responsabilidades (RACI)
                </CardTitle>
                <CardDescription className="text-slate-400 text-xs">Definição clara de papéis e responsabilidades operacionais</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
                  <div className="bg-slate-900/40 p-3 rounded border border-slate-800 space-y-1">
                    <span className="font-bold text-white block">R - Responsável (Responsible)</span>
                    <p className="text-slate-400 leading-relaxed">Quem efetivamente executa a tarefa ou atividade operacional.</p>
                  </div>
                  <div className="bg-slate-900/40 p-3 rounded border border-slate-800 space-y-1">
                    <span className="font-bold text-white block">A - Aprovador (Accountable)</span>
                    <p className="text-slate-400 leading-relaxed">Quem tem a palavra final, aprova a entrega e responde pelo sucesso.</p>
                  </div>
                  <div className="bg-slate-900/40 p-3 rounded border border-slate-800 space-y-1">
                    <span className="font-bold text-white block">C - Consultado (Consulted)</span>
                    <p className="text-slate-400 leading-relaxed">Especialista ou stakeholder cuja opinião é necessária antes/durante a tarefa.</p>
                  </div>
                  <div className="bg-slate-900/40 p-3 rounded border border-slate-800 space-y-1">
                    <span className="font-bold text-white block">I - Informado (Informed)</span>
                    <p className="text-slate-400 leading-relaxed">Quem precisa ser notificado após a conclusão ou tomada de decisão.</p>
                  </div>
                </div>
              </CardContent>
            </Card>

          </TabsContent>

        </Tabs>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-800/80 bg-[#070b16] py-8 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto space-y-2">
          <p>© 2026 Armazém de Stands. Todos os direitos reservados.</p>
          <p>Desenvolvido com foco em Business Intelligence & Operações de Alta Performance.</p>
        </div>
      </footer>

      {/* DIALOG DE UPLOAD */}
      <ExcelUploadDialog
        open={uploadDialogOpen}
        onOpenChange={setUploadDialogOpen}
        onDataLoaded={handleDataLoaded}
      />

    </div>
  );
}
