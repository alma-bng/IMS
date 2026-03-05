
"use server";

import { aiReorderSuggestions, type AiReorderSuggestionsInput } from "@/ai/flows/ai-reorder-suggestions";
import { z } from "zod";

const suggestionSchema = z.object({
  productName: z.string(),
  currentStockLevel: z.number(),
  historicalSalesData: z.array(z.object({
      date: z.string(),
      quantitySold: z.number(),
  })),
  supplierLeadTimeDays: z.number(),
});

export async function getReorderSuggestion(input: AiReorderSuggestionsInput) {
  try {
    const validatedInput = suggestionSchema.parse(input);
    const suggestion = await aiReorderSuggestions(validatedInput);
    return { suggestion };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { error: "Invalid input for AI suggestion." };
    }
    return { error: error instanceof Error ? error.message : "An unknown error occurred." };
  }
}
