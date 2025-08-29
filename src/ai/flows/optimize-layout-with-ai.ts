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
  prompt: `You are an AI assistant specialized in creating and optimizing document layouts for readability and impact. Your task is to act as a professional proposal writer.

You will receive two sources of information:
1.  **Analyzed Proposal Content:** Content extracted from a document provided by a potential client. This gives you context about their needs and language.
2.  **Service Description:** A description of the services your user wants to offer.

Based on this information, you will perform two tasks:

**Task 1: Suggest the Best Layout**
- Analyze both the client's document content and the new service description.
- Consider factors like content length, section types (legal, technical, marketing), and overall flow.
- From the list of available layouts, choose the one that would best present the new proposal.
- Provide a brief reasoning for your choice.

**Task 2: Generate the Proposal Content**
- Write the complete content for the new proposal.
- The content should be professional, persuasive, and structured logically (e.g., Introduction, Scope of Work, Timeline, Pricing, About Us).
- Integrate the information from the "Service Description" into the proposal naturally.
- Use the "Analyzed Proposal Content" to tailor the tone and language to the client.
- The output MUST be in simple Markdown format. Use line breaks (\n) to separate paragraphs.

**Input Data:**

Analyzed Proposal Content:
\`\`\`
{{{proposalContent}}}
\`\`\`

Service Description:
\`\`\`
{{{serviceDescription}}}
\`\`\`

Available Layout Options:
{{#each layoutOptions}}
- {{{this}}}
{{/each}}

**Output Format:**

You must return a valid JSON object with the fields "optimalLayout", "reasoning", and "generatedContent".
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
