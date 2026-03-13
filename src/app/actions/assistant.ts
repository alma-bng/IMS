'use server';

import { aiAssistant, type AiAssistantInput } from '@/ai/flows/ai-assistant-flow';
import { z } from 'zod';

const actionInputSchema = z.object({
  query: z.string(),
  context: z.any().optional(),
});


export async function getAssistantResponse(query: string, context?: any) {
  try {
    const validatedInput = actionInputSchema.parse({ query, context });
    
    const flowInput: AiAssistantInput = {
      query: validatedInput.query,
      products: validatedInput.context?.products,
      sales: validatedInput.context?.sales,
      suppliers: validatedInput.context?.suppliers,
      purchaseOrders: validatedInput.context?.purchaseOrders,
    };

    const result = await aiAssistant(flowInput);
    return { response: result.response };
  } catch (error) {
    console.error("Error in getAssistantResponse action:", error);
    if (error instanceof z.ZodError) {
      return { error: 'Invalid input for AI assistant.' };
    }
    const errorMessage = error instanceof Error ? error.message : String(error) || 'An unknown error occurred.';
    return { error: `AI Assistant failed: ${errorMessage}` };
  }
}
