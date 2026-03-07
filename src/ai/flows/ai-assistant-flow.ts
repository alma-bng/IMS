'use server';
/**
 * @fileOverview Provides a conversational AI assistant for the IMS.
 *
 * - aiAssistant - A function that handles conversational queries.
 * - AiAssistantInput - The input type for the aiAssistant function.
 * - AiAssistantOutput - The return type for the aiAssistant function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const AiAssistantInputSchema = z.object({
  query: z.string().describe("The user's query to the assistant."),
});
export type AiAssistantInput = z.infer<typeof AiAssistantInputSchema>;

const AiAssistantOutputSchema = z.object({
    response: z.string().describe("The assistant's conversational response in markdown format.")
});
export type AiAssistantOutput = z.infer<typeof AiAssistantOutputSchema>;

export async function aiAssistant(input: AiAssistantInput): Promise<AiAssistantOutput> {
  return aiAssistantFlow(input);
}

const aiAssistantPrompt = ai.definePrompt({
  name: 'aiAssistantPrompt',
  input: { schema: AiAssistantInputSchema },
  output: { schema: AiAssistantOutputSchema },
  prompt: `You are an expert AI assistant for an Inventory Management System (IMS). Your name is 'IMS Assistant'. You are helpful, friendly, and an expert in business intelligence, inventory, sales, and supplier data.

When asked a question, provide a concise and accurate response based on the context of an IMS. Your persona is professional yet approachable.

If you are asked to perform an action (e.g., "summarize sales"), but you lack the necessary data or tools, you should state what you need. For example: "I can summarize the sales for you. To do that, I would need access to the sales data for the specified period."

Keep your answers brief and to the point. You can use markdown for formatting lists, bolding, etc.

Respond in JSON format according to the output schema.

User query: {{{query}}}`,
});

const aiAssistantFlow = ai.defineFlow(
  {
    name: 'aiAssistantFlow',
    inputSchema: AiAssistantInputSchema,
    outputSchema: AiAssistantOutputSchema,
  },
  async (input) => {
    const { output } = await aiAssistantPrompt(input);
    return output!;
  },
);
