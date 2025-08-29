'use server';
/**
 * @fileOverview AI-powered layout optimization for contract proposals.
 *
 * - optimizeLayout - Analyzes proposal content and suggests the best layout option.
 * - OptimizeLayoutInput - Input type for the optimizeLayout function.
 * - OptimizeLayoutOutput - Return type for the optimizeLayout function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const OptimizeLayoutInputSchema = z.object({
  proposalContent: z
    .string()
    .describe('The content of the proposal, including sections and text, potentially extracted from a client document.'),
  serviceDescription: z
    .string()
    .describe('A description of the services to be offered in the proposal.'),
  layoutOptions: z
    .array(z.string())
    .describe('An array of available layout options (e.g., "Option A", "Option B").'),
});
export type OptimizeLayoutInput = z.infer<typeof OptimizeLayoutInputSchema>;

const OptimizeLayoutOutputSchema = z.object({
  optimalLayout: z
    .string()
    .describe('The suggested optimal layout option for the given proposal content.'),
  reasoning: z
    .string()
    .describe('The AI reasoning behind the layout recommendation.'),
  generatedContent: z
    .string()
    .describe('The full, generated content of the proposal, formatted in Markdown.'),
});
export type OptimizeLayoutOutput = z.infer<typeof OptimizeLayoutOutputSchema>;

export async function optimizeLayout(input: OptimizeLayoutInput): Promise<OptimizeLayoutOutput> {
  return optimizeLayoutFlow(input);
}

const prompt = ai.definePrompt({
  name: 'optimizeLayoutPrompt',
  input: {schema: OptimizeLayoutInputSchema},
  output: {schema: OptimizeLayoutOutputSchema},
  prompt: `Você é um assistente de IA especializado em criar e otimizar layouts de documentos para legibilidade e impacto. Sua tarefa é atuar como um redator de propostas profissional. A resposta DEVE ser em português do Brasil.

Você receberá duas fontes de informação:
1.  **Conteúdo Analisado da Proposta:** Conteúdo extraído de um documento fornecido por um cliente em potencial. Isso lhe dá contexto sobre suas necessidades e linguagem.
2.  **Descrição do Serviço:** Uma descrição dos serviços que seu usuário deseja oferecer.

Com base nessas informações, você executará duas tarefas:

**Tarefa 1: Sugerir o Melhor Layout**
- Analise tanto o conteúdo do documento do cliente quanto a nova descrição do serviço.
- Considere fatores como comprimento do conteúdo, tipos de seção (jurídica, técnica, marketing) e o fluxo geral.
- Na lista de layouts disponíveis, escolha aquele que melhor apresentaria a nova proposta.
- Forneça uma breve justificativa para sua escolha.

**Tarefa 2: Gerar o Conteúdo da Proposta**
- Escreva o conteúdo completo para a nova proposta.
- O conteúdo deve ser profissional, persuasivo e estruturado de forma lógica (por exemplo, Introdução, Escopo do Trabalho, Cronograma, Preços, Sobre Nós).
- Integre as informações da "Descrição do Serviço" na proposta de forma natural.
- Use o "Conteúdo Analisado da Proposta" para adaptar o tom e a linguagem ao cliente.
- A saída DEVE estar em formato Markdown simples. Use quebras de linha (\n) para separar os parágrafos.

**Dados de Entrada:**

Conteúdo Analisado da Proposta:
\`\`\`
{{{proposalContent}}}
\`\`\`

Descrição do Serviço:
\`\`\`
{{{serviceDescription}}}
\`\`\`

Opções de Layout Disponíveis:
{{#each layoutOptions}}
- {{{this}}}
{{/each}}

**Formato de Saída:**

Você deve retornar um objeto JSON válido com os campos "optimalLayout", "reasoning" e "generatedContent". A resposta DEVE ser em português do Brasil.
`,
});

const optimizeLayoutFlow = ai.defineFlow(
  {
    name: 'optimizeLayoutFlow',
    inputSchema: OptimizeLayoutInputSchema,
    outputSchema: OptimizeLayoutOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
