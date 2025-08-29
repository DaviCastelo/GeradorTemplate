'use server';
/**
 * @fileOverview An AI flow to summarize document content.
 *
 * - summarizeDocument - Analyzes document content and generates a summary.
 * - SummarizeDocumentInput - Input type for the summarizeDocument function.
 * - SummarizeDocumentOutput - Return type for the summarizeDocument function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SummarizeDocumentInputSchema = z.object({
  documentContent: z
    .string()
    .describe('The full text content extracted from a document (PDF, TXT, etc.).'),
});
export type SummarizeDocumentInput = z.infer<typeof SummarizeDocumentInputSchema>;

const SummarizeDocumentOutputSchema = z.object({
  summary: z
    .string()
    .describe('A concise summary of the provided document, focusing on identifying the company and its main points.'),
});
export type SummarizeDocumentOutput = z.infer<typeof SummarizeDocumentOutputSchema>;

export async function summarizeDocument(input: SummarizeDocumentInput): Promise<SummarizeDocumentOutput> {
  return summarizeDocumentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeDocumentPrompt',
  input: { schema: SummarizeDocumentInputSchema },
  output: { schema: SummarizeDocumentOutputSchema },
  prompt: `Você é um assistente de IA especializado em analisar documentos de negócios. Sua tarefa é ler o conteúdo do documento fornecido e gerar um resumo breve e perspicaz sobre a empresa ou entidade que ele representa. A resposta DEVE ser em português do Brasil.

Concentre-se nos seguintes pontos:
- Qual é o nome da empresa?
- Qual é a sua principal área de negócio ou o tópico principal do documento?
- Qual é o tom geral ou o propósito do documento (por exemplo, solicitação de proposta, material de marketing, especificação técnica)?

Sintetize essas informações em um parágrafo curto.

Conteúdo do Documento:
\`\`\`
{{{documentContent}}}
\`\`\`

Você deve retornar um objeto JSON válido com o campo "summary". A resposta DEVE ser em português do Brasil.
`,
});

const summarizeDocumentFlow = ai.defineFlow(
  {
    name: 'summarizeDocumentFlow',
    inputSchema: SummarizeDocumentInputSchema,
    outputSchema: SummarizeDocumentOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
