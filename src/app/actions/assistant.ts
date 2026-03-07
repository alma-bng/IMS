'use server';

import { aiAssistant } from '@/ai/flows/ai-assistant-flow';
import { z } from 'zod';

const AiAssistantInputSchema = z.string();

export async function getAssistantResponse(query: string) {
  try {
    const validatedInput = AiAssistantInputSchema.parse(query);
    const response = await aiAssistant(validatedInput);
    return { response };
  } catch (error) {
    console.error("Error in getAssistantResponse action:", error);
    if (error instanceof z.ZodError) {
      return { error: 'Invalid input for AI assistant.' };
    }
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { error: `AI Assistant failed: ${errorMessage}` };
  }
}
