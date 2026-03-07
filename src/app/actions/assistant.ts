'use server';

import { aiAssistant, type AiAssistantInput } from '@/ai/flows/ai-assistant-flow';
import { z } from 'zod';

const inputQuerySchema = z.string();

export async function getAssistantResponse(query: string) {
  try {
    const validatedQuery = inputQuerySchema.parse(query);
    const flowInput: AiAssistantInput = { query: validatedQuery };
    const response = await aiAssistant(flowInput);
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
