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
});
export type OptimizeLayoutOutput = z.infer<typeof OptimizeLayoutOutputSchema>;

export async function optimizeLayout(input: OptimizeLayoutInput): Promise<OptimizeLayoutOutput> {
  return optimizeLayoutFlow(input);
}

const prompt = ai.definePrompt({
  name: 'optimizeLayoutPrompt',
  input: {schema: OptimizeLayoutInputSchema},
  output: {schema: OptimizeLayoutOutputSchema},
  prompt: `You are an AI assistant specialized in optimizing document layouts for readability and impact. Given the content of a proposal (which might be from a client's document) and a set of available layout options, you will analyze the content and suggest the best layout option for a new proposal to be sent to that client.

Proposal Content to Analyze:
{{{proposalContent}}}

Available Layout Options:
{{#each layoutOptions}}{{{this}}}
{{/each}}

Consider factors such as content length, section types (like legal clauses, technical specifications, or marketing points), and overall flow to determine the most suitable layout. Explain your reasoning for the recommendation. Your goal is to choose a layout that best presents a new proposal based on the provided material.

Output:
Optimal Layout: {{optimalLayout}}
Reasoning: {{reasoning}}`,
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
