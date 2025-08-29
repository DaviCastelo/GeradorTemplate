'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import type { OptimizeLayoutOutput } from '@/ai/flows/optimize-layout-with-ai';
import { optimizeLayout } from '@/ai/flows/optimize-layout-with-ai';
import { summarizeDocument } from '@/ai/flows/summarize-document-flow';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { AlertCircle, CheckCircle, FileText, Loader2, Sparkles, Wand2, Image as ImageIcon, Upload, FileType, FileSearch } from 'lucide-react';
import ProposalTemplatePreview from './proposal-template-preview';
import { GvaLogo } from './logo';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import * as pdfjsLib from 'pdfjs-dist';

// Configure o worker do PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

const layoutOptions = [
  { id: 'classic-corporate', name: 'Corporativo Clássico', description: 'Um layout atemporal e profissional para propostas formais.' },
  { id: 'modern-minimalist', name: 'Moderno e Minimalista', description: 'Design limpo, espaçoso e com foco em imagens.' },
  { id: 'sidebar-spotlight', name: 'Barra Lateral em Destaque', description: 'Destaca detalhes importantes em uma barra lateral dedicada.' },
  { id: 'data-driven', name: 'Orientado a Dados', description: 'Perfeito para propostas com gráficos e métricas.' },
  { id: 'creative-bold', name: 'Criativo e Ousado', description: 'Layout assimétrico com tipografia forte.' },
  { id: 'compact-info', name: 'Informação Compacta', description: 'Um layout denso de duas colunas para conteúdo com muito texto.' },
];

export default function ProposalDashboard() {
  const [extractedContent, setExtractedContent] = useState('');
  const [documentSummary, setDocumentSummary] = useState('');
  const [serviceDescription, setServiceDescription] = useState('');
  const [logo, setLogo] = useState<string | null>(null);
  const [optimizationResult, setOptimizationResult] = useState<OptimizeLayoutOutput | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedLayout, setSelectedLayout] = useState<string>(layoutOptions[0].id);
  const [fileName, setFileName] = useState<string | null>(null);
  const { toast } = useToast();
  
  const extractTextFromFile = async (file: File): Promise<string> => {
    let text = '';
    if (file.type === 'text/plain') {
      text = await file.text();
    } else if (file.type === 'application/pdf') {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
      const numPages = pdf.numPages;
      for (let i = 1; i <= numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items.map(item => ('str' in item ? item.str : '')).join(' ');
        text += pageText + '\n\n';
      }
    }
    return text;
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setDocumentSummary('');
    setExtractedContent('');
    setIsAnalyzing(true);
    setOptimizationResult(null);

    try {
      const text = await extractTextFromFile(file);
      setExtractedContent(text);
      
      if (!text.trim()) {
        toast({
          variant: 'destructive',
          title: 'Arquivo Vazio',
          description: 'O arquivo selecionado não contém texto para análise.',
        });
        return;
      }

      toast({
        title: 'Arquivo Carregado',
        description: `O conteúdo de "${file.name}" foi extraído. Analisando com a IA...`,
      });
      
      const result = await summarizeDocument({ documentContent: text });
      setDocumentSummary(result.summary);

    } catch (error) {
      console.error('Error processing file or summarizing:', error);
      toast({
        variant: 'destructive',
        title: 'Erro ao Processar Arquivo',
        description: 'Não foi possível ler ou analisar o conteúdo do arquivo.',
      });
      setExtractedContent('');
      setFileName(null);
    } finally {
        setIsAnalyzing(false);
    }
  };

  const handleGenerateProposal = async () => {
    if (!documentSummary && !serviceDescription.trim()) {
      toast({
        variant: 'destructive',
        title: 'Faltam informações',
        description: 'Por favor, descreva os serviços ou envie um arquivo para análise.',
      });
      return;
    }
    if (!serviceDescription.trim()) {
      toast({
        variant: 'destructive',
        title: 'Descrição dos Serviços Vazia',
        description: 'Por favor, descreva os serviços que você vai oferecer.',
      });
      return;
    }
    setIsGenerating(true);
    setOptimizationResult(null);

    try {
      const result = await optimizeLayout({
        proposalContent: documentSummary || "N/A",
        serviceDescription,
        layoutOptions: layoutOptions.map(o => o.name),
      });
      
      const recommendedOption = layoutOptions.find(o => o.name === result.optimalLayout);
      
      if (recommendedOption) {
        setSelectedLayout(recommendedOption.id);
      }
      
      toast({
        title: 'Proposta Gerada!',
        description: `A IA recomenda o layout "${result.optimalLayout}". O download começará em breve.`,
      });
      
      // Define o resultado da otimização e aciona a impressão após uma pequena pausa
      setOptimizationResult(result);
      setTimeout(() => {
        window.print();
      }, 500); // Pausa para garantir que o DOM seja atualizado

    } catch (error) {
      console.error('Error optimizing layout:', error);
      toast({
        variant: 'destructive',
        title: 'Falha na Otimização',
        description: 'Ocorreu um erro ao gerar sua proposta.',
      });
    } finally {
      setIsGenerating(false);
    }
  };
  
  const handlePrint = () => {
    if (!optimizationResult) {
       toast({
        variant: 'destructive',
        title: 'Gere uma proposta primeiro',
        description: 'Use o painel à esquerda para gerar uma proposta antes de exportar.',
      });
      return;
    }
    window.print();
  }

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const proposalToPrint = useMemo(() => {
    if (!optimizationResult) return null;
    return <PrintableView layoutId={selectedLayout} proposalContent={optimizationResult?.generatedContent ?? ''} logo={logo} />;
  }, [selectedLayout, optimizationResult, logo]);


  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 z-10 flex items-center justify-between h-16 px-4 md:px-6 bg-background/80 backdrop-blur-sm border-b no-print">
        <div className="flex items-center gap-4">
          <GvaLogo className="h-6 w-auto" />
          <h1 className="text-xl font-headline font-semibold text-primary">Gerador de Propostas</h1>
        </div>
        <div className="flex items-center gap-2">
           <Button onClick={handlePrint}>
            <FileText className="mr-2 h-4 w-4" />
            Exportar para PDF
          </Button>
        </div>
      </header>
      
      <div className="flex-1 w-full max-w-screen-2xl mx-auto">
        <main className="grid md:grid-cols-[380px_1fr] lg:grid-cols-[420px_1fr] gap-8 p-4 md:p-8 no-print">
          <aside className="space-y-6 md:sticky md:top-24 h-fit">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline text-primary">
                  <Sparkles className="text-accent" />
                  Gerador de Propostas com IA
                </CardTitle>
                <CardDescription>
                  Forneça os detalhes para a IA criar uma proposta profissional.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                 <div>
                  <Label htmlFor="proposal-file-upload" className="flex items-center gap-2 mb-2">
                    <Upload className="w-4 h-4" />
                    1. Análise de Documento do Cliente (Opcional)
                  </Label>
                  <label htmlFor="proposal-file-upload" className="flex flex-col items-center justify-center w-full h-32 px-4 transition bg-white border-2 border-dashed rounded-lg cursor-pointer hover:border-primary/80">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <Upload className="w-8 h-8 mb-2 text-gray-500" />
                          <p className="mb-2 text-sm text-gray-500"><span className="font-semibold">Clique para enviar</span> ou arraste</p>
                          <p className="text-xs text-gray-500">PDF ou TXT</p>
                      </div>
                      <Input id="proposal-file-upload" type="file" className="hidden" accept=".pdf,.txt" onChange={handleFileChange} />
                  </label>
                  {fileName && !isAnalyzing && <p className="mt-2 text-xs text-center text-gray-600">Arquivo: {fileName}</p>}
                  {isAnalyzing && (
                    <div className="flex items-center justify-center mt-2 text-sm text-gray-600">
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Analisando documento...
                    </div>
                  )}
                </div>
                <div>
                  <Label htmlFor="service-description" className="flex items-center gap-2 mb-2">
                    <FileType className="w-4 h-4" />
                    2. Descrição dos Serviços
                  </Label>
                  <Textarea
                    id="service-description"
                    placeholder="Descreva os serviços que você vai oferecer, o escopo, os entregáveis, etc."
                    value={serviceDescription}
                    onChange={(e) => setServiceDescription(e.target.value)}
                    rows={5}
                  />
                </div>
                 {!documentSummary && (
                   <Button onClick={handleGenerateProposal} disabled={isGenerating} className="w-full">
                      {isGenerating ? <Loader2 className="animate-spin" /> : <Wand2 />}
                      <span>{isGenerating ? 'Gerando...' : 'Gerar Proposta'}</span>
                    </Button>
                 )}
              </CardContent>
            </Card>
            
            {documentSummary && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 font-headline text-primary">
                      <FileSearch className="text-accent" />
                      Análise da IA sobre o Cliente
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{documentSummary}</p>
                  </CardContent>
                  <CardFooter>
                    <Button onClick={handleGenerateProposal} disabled={isGenerating} className="w-full">
                      {isGenerating ? <Loader2 className="animate-spin" /> : <Wand2 />}
                      <span>{isGenerating ? 'Gerando...' : 'Gerar Proposta'}</span>
                    </Button>
                  </CardFooter>
                </Card>
            )}

             <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline text-primary">
                  <ImageIcon className="text-accent" />
                  Marca
                </CardTitle>
                <CardDescription>
                  Faça o upload do logo da sua empresa (tamanho recomendado: 200x50 pixels).
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Input type="file" accept="image/*" onChange={handleLogoUpload} className="text-sm" />
                {logo && (
                  <div className="mt-4 p-4 border rounded-md bg-white flex items-center justify-center">
                    <img src={logo} alt="Logo enviado" className="max-h-16" />
                  </div>
                )}
              </CardContent>
            </Card>

            {optimizationResult && (
              <Alert className="bg-green-50 border-green-200">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertTitle className="font-headline text-green-800">Recomendação da IA</AlertTitle>
                <AlertDescription className="space-y-2 text-green-700">
                  <p>
                    O melhor layout é{' '}
                    <strong className="text-green-900">{optimizationResult.optimalLayout}</strong>.
                  </p>
                  <p className="text-xs">{optimizationResult.reasoning}</p>
                </AlertDescription>
              </Alert>
            )}

            {!optimizationResult && !isAnalyzing && !isGenerating && !documentSummary && (
                <Alert variant="default" className="bg-primary/5 border-primary/20">
                <AlertCircle className="h-4 w-4 text-primary/80" />
                <AlertTitle className="font-headline text-primary/90">Como funciona</AlertTitle>
                <AlertDescription className="text-primary/80">
                  Nossa GenAI analisa a descrição dos serviços e o documento do cliente para criar uma proposta completa e sugerir o layout mais eficaz.
                </AlertDescription>
              </Alert>
            )}

          </aside>

          <section>
            <h2 className="text-3xl font-headline font-bold mb-6 text-primary">Escolha um Modelo</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {layoutOptions.map((option) => (
                <Card
                  key={option.id}
                  id={option.id}
                  onClick={() => setSelectedLayout(option.id)}
                  className={cn(
                    'cursor-pointer transition-all hover:shadow-xl hover:-translate-y-1 flex flex-col',
                    selectedLayout === option.id && 'ring-2 ring-primary ring-offset-2 shadow-xl'
                  )}
                >
                  <CardHeader className="p-4">
                    <ProposalTemplatePreview layoutId={option.id} />
                  </CardHeader>
                  <CardContent className="flex-grow p-4 pt-0">
                    <h3 className="text-lg font-headline font-semibold">{option.name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{option.description}</p>
                  </CardContent>
                  <CardFooter className="p-4 pt-0">
                    <div className={cn('w-full text-center py-2 rounded-md text-sm font-medium', selectedLayout === option.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
                      {selectedLayout === option.id ? 'Selecionado' : 'Selecionar'}
                    </div>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </section>
        </main>
      </div>

      <div className="hidden printable">
        {proposalToPrint}
      </div>
    </div>
  );
}

const RenderGeneratedContent = ({ content }: { content: string }) => {
    if (!content || content.trim() === 'N/A') {
        return (
            <>
                <h2 className="font-headline text-2xl font-bold text-slate-700 border-b-2 border-slate-200 pb-2 mb-4">
                    1. Introdução
                </h2>
                <p>Este documento descreve nossa proposta para [Nome do Projeto]. Estamos confiantes de que nossa abordagem e experiência se alinham perfeitamente com seus requisitos e estamos entusiasmados com a perspectiva de parceria para alcançar seus objetivos.</p>
                <p>Este é um texto de exemplo. O conteúdo gerado pela IA aparecerá aqui quando você usar o otimizador.</p>

                <h2 className="font-headline text-2xl font-bold text-slate-700 border-b-2 border-slate-200 pb-2 mb-4 mt-10">
                    2. Escopo do Trabalho
                </h2>
                <p>O escopo do trabalho seria detalhado aqui. O layout selecionado influenciaria como diferentes seções como esta são estruturadas. Para esta visualização de impressão, estamos mostrando uma estrutura genérica.</p>
                <ul className="list-disc list-inside">
                    <li>Fase 1: Descoberta e Planejamento</li>
                    <li>Fase 2: Design e Desenvolvimento</li>
                    <li>Fase 3: Teste e Implantação</li>
                    <li>Fase 4: Treinamento e Entrega</li>
                </ul>
            </>
        );
    }
    
    // Divide o conteúdo em linhas, remove linhas vazias.
    const lines = content.split(/\r?\n/).filter(line => line.trim() !== '');

    return lines.map((line, i) => {
        line = line.trim();
        // Verifica se a linha é um título (começa com #)
        if (line.startsWith('#')) {
            const level = (line.match(/#/g) || []).length;
            // O HTML só suporta h1 a h6.
            const safeLevel = Math.max(1, Math.min(6, level));
            const HeadingTag = `h${safeLevel + 1}` as keyof JSX.IntrinsicElements;
            const text = line.replace(/#/g, '').trim();
            return <HeadingTag key={i} className="font-headline font-bold text-slate-700 border-b-2 border-slate-200 pb-2 mb-4 mt-8">{text}</HeadingTag>;

        }
        // Se não for um título, trata como um parágrafo.
        // Remove a sintaxe de negrito do Markdown para renderização simples.
        return <p key={i}>{line.replace(/\*\*/g, '')}</p>;
    });
};


const PrintableView = ({ layoutId, proposalContent, logo }: { layoutId: string; proposalContent: string, logo: string | null }) => {
    const [date, setDate] = useState('');

    useEffect(() => {
        setDate(new Date().toLocaleDateString('pt-BR'));
    }, []);

    const header = (
        <header className="flex justify-between items-start pb-8 border-b border-gray-200 printable-header">
            <div>
                <h1 className="font-headline text-4xl font-bold text-slate-800">Proposta de Projeto</h1>
                <p className="text-slate-500 mt-2">Preparado para: Cliente</p>
                <p className="text-slate-500 text-sm">Data: {date}</p>
            </div>
            {logo ? (
                <img src={logo} alt="Logo da Empresa" style={{ maxHeight: '50px' }} />
            ) : (
                <GvaLogo className="h-12 w-auto" />
            )}
        </header>
    );

    const footer = (
        <footer className="mt-12 pt-6 border-t border-gray-200 text-center text-xs text-gray-500 absolute bottom-12 left-12 right-12">
            <p className="font-semibold">GVA Solutions</p>
            <p>Avenida da Tecnologia, 123, Cidade da Inovação | proposta.gva.com | (11) 98765-4321</p>
            <p className="mt-2">Agradecemos a consideração de nossa proposta. Aguardamos seu contato.</p>
        </footer>
    );

    const mainContent = (
        <main className="mt-10">
            <section>
                <div className="space-y-4 text-gray-700 leading-relaxed prose">
                    <RenderGeneratedContent content={proposalContent} />
                </div>
            </section>
        </main>
    );

    const renderLayout = () => {
        switch (layoutId) {
            case 'classic-corporate':
                return (
                    <div className="font-body bg-white text-black flex relative" style={{ width: '210mm', minHeight: '297mm', margin: '0 auto' }}>
                        <aside className="w-1/3 bg-slate-800 text-white p-8 flex flex-col justify-between">
                            <div>
                                {logo ? <img src={logo} alt="Logo" className="max-h-12 mb-12" /> : <GvaLogo className="h-12 w-auto mb-12" />}
                                <h3 className="font-headline font-bold text-slate-300 tracking-wider">CONTATO</h3>
                                <p className="text-sm text-slate-400 mt-2">proposta.gva.com</p>
                                <p className="text-sm text-slate-400">(11) 98765-4321</p>
                                <p className="text-sm text-slate-400">contato@gva.com</p>
                            </div>
                            <div>
                                <h3 className="font-headline font-bold text-slate-300 tracking-wider">CLIENTE</h3>
                                <p className="text-sm text-slate-400 mt-2">Nome do Cliente</p>
                             </div>
                        </aside>
                        <div className="w-2/3 p-12">
                            <header className="pb-8 printable-header">
                                <p className="text-slate-500 text-sm">Data: {date}</p>
                                <h1 className="font-headline text-5xl font-bold text-slate-800 mt-2">Proposta de Projeto</h1>
                            </header>
                            {mainContent}
                        </div>
                    </div>
                );
            case 'modern-minimalist':
                return (
                    <div className="font-body bg-white text-black relative" style={{ width: '210mm', minHeight: '297mm', margin: '0 auto' }}>
                        <header className="bg-slate-50 p-12 flex justify-between items-center printable-header">
                            <div>
                                <h1 className="font-headline text-5xl font-bold text-slate-800">Proposta</h1>
                                <p className="text-slate-500 mt-2">Data: {date}</p>
                            </div>
                            {logo ? <img src={logo} alt="Logo" className="max-h-12" /> : <GvaLogo className="h-12 w-auto" />}
                        </header>
                        <div className="p-12">
                            {mainContent}
                        </div>
                        {footer}
                    </div>
                );
            case 'sidebar-spotlight':
                return (
                     <div className="p-12 font-body bg-white text-black flex relative" style={{ width: '210mm', minHeight: '297mm', margin: '0 auto' }}>
                        <aside className="w-1/3 bg-slate-50 p-6 pr-8 space-y-8">
                             <div>
                                <h3 className="font-headline font-bold text-slate-600">CLIENTE</h3>
                                <p className="text-sm text-slate-500">Nome do Cliente</p>
                             </div>
                             <div>
                                <h3 className="font-headline font-bold text-slate-600">DATA</h3>
                                <p className="text-sm text-slate-500">{date}</p>
                             </div>
                              <div>
                                <h3 className="font-headline font-bold text-slate-600">EMPRESA</h3>
                                 {logo ? <img src={logo} alt="Logo" className="mt-2 max-h-10" /> : <GvaLogo className="mt-2 h-10 w-auto" />}
                             </div>
                        </aside>
                        <div className="w-2/3 p-8 pl-10">
                            <h1 className="font-headline text-4xl font-bold text-slate-800">Proposta de Projeto</h1>
                            {mainContent}
                        </div>
                        {footer}
                    </div>
                );
             case 'compact-info':
                return (
                     <div className="p-12 font-body bg-white text-black relative" style={{ width: '210mm', minHeight: '297mm', margin: '0 auto' }}>
                        {header}
                         <main className="mt-10">
                            <section>
                                <div className="space-y-4 text-gray-700 leading-relaxed prose columns-2 gap-8">
                                    <RenderGeneratedContent content={proposalContent} />
                                </div>
                            </section>
                        </main>
                        {footer}
                    </div>
                );
            default: // data-driven, creative-bold
                return (
                    <div className="p-12 font-body bg-white text-black relative" style={{ width: '210mm', minHeight: '297mm', margin: '0 auto' }}>
                        {header}
                        {mainContent}
                        {footer}
                    </div>
                );
        }
    };

    return renderLayout();
};
