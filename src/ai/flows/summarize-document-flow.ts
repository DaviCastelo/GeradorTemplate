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
  prompt: `You are an AI assistant skilled at analyzing business documents. Your task is to read the provided document content and generate a brief, insightful summary about the company or entity it represents.

Focus on the following points:
- What is the company's name?
- What is their primary area of business or the main topic of the document?
- What is the overall tone or purpose of the document (e.g., request for proposal, marketing material, technical specification)?

Synthesize this information into a short paragraph.

Document Content:
\`\`\`
{{{documentContent}}}
\`\`\`

You must return a valid JSON object with the "summary" field.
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
