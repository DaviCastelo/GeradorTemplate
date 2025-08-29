'use client';

import { useState, useEffect } from 'react';
import type { OptimizeLayoutOutput } from '@/ai/flows/optimize-layout-with-ai';
import { optimizeLayout } from '@/ai/flows/optimize-layout-with-ai';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { AlertCircle, ArrowRight, CheckCircle, FileText, Loader2, Sparkles, Wand2, Image as ImageIcon } from 'lucide-react';
import ProposalTemplatePreview from './proposal-template-preview';
import { GvaLogo } from './logo';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Input } from './ui/input';

const layoutOptions = [
  { id: 'classic-corporate', name: 'Classic Corporate', description: 'A timeless, professional layout for formal proposals.' },
  { id: 'modern-minimalist', name: 'Modern Minimalist', description: 'Clean, spacious, and image-forward design.' },
  { id: 'sidebar-spotlight', name: 'Sidebar Spotlight', description: 'Highlights key details in a dedicated sidebar.' },
  { id: 'data-driven', name: 'Data-Driven', description: 'Perfect for proposals with charts and metrics.' },
  { id: 'creative-bold', name: 'Creative & Bold', description: 'Asymmetric layout with strong typography.' },
  { id: 'compact-info', name: 'Compact Info', description: 'A dense, two-column layout for text-heavy content.' },
];

export default function ProposalDashboard() {
  const [proposalContent, setProposalContent] = useState('');
  const [logo, setLogo] = useState<string | null>(null);
  const [optimizationResult, setOptimizationResult] = useState<OptimizeLayoutOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedLayout, setSelectedLayout] = useState<string | null>(layoutOptions[0].id);
  const { toast } = useToast();

  const handleOptimize = async () => {
    if (!proposalContent.trim()) {
      toast({
        variant: 'destructive',
        title: 'Content is empty',
        description: 'Please paste your proposal content before optimizing.',
      });
      return;
    }

    setIsLoading(true);
    setOptimizationResult(null);

    try {
      const result = await optimizeLayout({
        proposalContent,
        layoutOptions: layoutOptions.map(o => o.name),
      });
      setOptimizationResult(result);
      const recommendedOption = layoutOptions.find(o => o.name === result.optimalLayout);
      if (recommendedOption) {
        setSelectedLayout(recommendedOption.id);
        document.getElementById(recommendedOption.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      toast({
        title: 'Optimization Complete!',
        description: `AI recommends the "${result.optimalLayout}" layout.`,
      });
    } catch (error) {
      console.error('Error optimizing layout:', error);
      toast({
        variant: 'destructive',
        title: 'Optimization Failed',
        description: 'An error occurred while analyzing your proposal.',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handlePrint = () => {
    if (!selectedLayout) {
       toast({
        variant: 'destructive',
        title: 'No Layout Selected',
        description: 'Please select a layout to print.',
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

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 z-10 flex items-center justify-between h-16 px-4 md:px-6 bg-background/80 backdrop-blur-sm border-b no-print">
        <div className="flex items-center gap-4">
          <GvaLogo className="h-6 w-auto" />
          <h1 className="text-xl font-headline font-semibold text-primary">Proposal Generator</h1>
        </div>
        <div className="flex items-center gap-2">
           <Button onClick={handlePrint}>
            <FileText className="mr-2 h-4 w-4" />
            Export to PDF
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
                  AI Layout Optimizer
                </CardTitle>
                <CardDescription>
                  Paste your proposal text and let our AI find the best layout for your content.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Paste your full proposal content here..."
                  className="h-48 resize-y bg-white"
                  value={proposalContent}
                  onChange={(e) => setProposalContent(e.target.value)}
                />
              </CardContent>
              <CardFooter>
                <Button onClick={handleOptimize} disabled={isLoading} className="w-full">
                  {isLoading ? <Loader2 className="animate-spin" /> : <Wand2 />}
                  <span>{isLoading ? 'Analyzing...' : 'Optimize Layout'}</span>
                </Button>
              </CardFooter>
            </Card>

             <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline text-primary">
                  <ImageIcon className="text-accent" />
                  Branding
                </CardTitle>
                <CardDescription>
                  Upload your company logo (recommended size: 200x50 pixels).
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Input type="file" accept="image/*" onChange={handleLogoUpload} className="text-sm" />
                {logo && (
                  <div className="mt-4 p-4 border rounded-md bg-white flex items-center justify-center">
                    <img src={logo} alt="Uploaded logo" className="max-h-16" />
                  </div>
                )}
              </CardContent>
            </Card>

            {optimizationResult && (
              <Alert className="bg-green-50 border-green-200">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertTitle className="font-headline text-green-800">AI Recommendation</AlertTitle>
                <AlertDescription className="space-y-2 text-green-700">
                  <p>
                    The best layout is{' '}
                    <strong className="text-green-900">{optimizationResult.optimalLayout}</strong>.
                  </p>
                  <p className="text-xs">{optimizationResult.reasoning}</p>
                </AlertDescription>
              </Alert>
            )}

            {!optimizationResult && !isLoading && (
                <Alert variant="default" className="bg-primary/5 border-primary/20">
                <AlertCircle className="h-4 w-4 text-primary/80" />
                <AlertTitle className="font-headline text-primary/90">How it works</AlertTitle>
                <AlertDescription className="text-primary/80">
                  Our GenAI model analyzes your content's structure, length, and key elements to suggest the most effective and readable proposal layout from the options available.
                </AlertDescription>
              </Alert>
            )}

          </aside>

          <section>
            <h2 className="text-3xl font-headline font-bold mb-6 text-primary">Choose a Template</h2>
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
                      {selectedLayout === option.id ? 'Selected' : 'Select'}
                    </div>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </section>
        </main>
      </div>

      <div className="hidden printable">
        {selectedLayout && <PrintableView layoutId={selectedLayout} proposalContent={proposalContent} logo={logo} />}
      </div>
    </div>
  );
}

const PrintableView = ({ layoutId, proposalContent, logo }: { layoutId: string; proposalContent: string, logo: string | null }) => {
    const contentParagraphs = proposalContent.split('\n').filter(p => p.trim() !== '');
    const [date, setDate] = useState('');

    useEffect(() => {
        setDate(new Date().toLocaleDateString());
    }, []);

    return (
        <div className="p-12 font-body bg-white text-black" style={{ width: '210mm', minHeight: '297mm', margin: '0 auto' }}>
            <header className="flex justify-between items-start pb-8 border-b border-gray-200 printable-header">
                <div>
                    <h1 className="font-headline text-4xl font-bold text-slate-800">Project Proposal</h1>
                    <p className="text-slate-500 mt-2">Prepared for: Valued Client</p>
                    <p className="text-slate-500 text-sm">Date: {date}</p>
                </div>
                {logo ? (
                  <img src={logo} alt="Company Logo" style={{ maxHeight: '50px' }} />
                ) : (
                  <GvaLogo className="h-12 w-auto" />
                )}
            </header>
            <main className="mt-10">
                <section>
                    <h2 className="font-headline text-2xl font-bold text-slate-700 border-b-2 border-slate-200 pb-2 mb-4">
                        1. Introduction
                    </h2>
                    <div className="space-y-4 text-gray-700 leading-relaxed prose">
                        {contentParagraphs.length > 0 ? (
                            contentParagraphs.map((p, i) => <p key={i}>{p}</p>)
                        ) : (
                            <>
                                <p>This document outlines our proposal for [Project Name]. We are confident that our approach and expertise align perfectly with your requirements, and we are excited about the prospect of partnering with you to achieve your goals.</p>
                                <p>This is placeholder text. Your proposal content will appear here when you enter it into the optimizer.</p>
                            </>
                        )}
                    </div>
                </section>
                <section className="mt-10">
                    <h2 className="font-headline text-2xl font-bold text-slate-700 border-b-2 border-slate-200 pb-2 mb-4">
                        2. Scope of Work
                    </h2>
                    <div className="space-y-4 text-gray-700 leading-relaxed prose">
                       <p>The scope of work would be detailed here. The selected layout, <strong>{layoutId}</strong>, would influence how different sections like this are structured, perhaps incorporating tables, lists, or callouts for emphasis. For this printable preview, we are showing a generic structure.</p>
                       <ul className="list-disc list-inside">
                           <li>Phase 1: Discovery and Planning</li>
                           <li>Phase 2: Design and Development</li>
                           <li>Phase 3: Testing and Deployment</li>
                           <li>Phase 4: Training and Handover</li>
                       </ul>
                    </div>
                </section>
            </main>
             <footer className="mt-12 pt-6 border-t border-gray-200 text-center text-xs text-gray-500 absolute bottom-12 left-12 right-12">
                <p className="font-semibold">GVA Solutions</p>
                <p>123 Tech Avenue, Innovation City | proposal.gva.com | (123) 456-7890</p>
                <p className="mt-2">Thank you for considering our proposal. We look forward to hearing from you.</p>
            </footer>
        </div>
    );
};
