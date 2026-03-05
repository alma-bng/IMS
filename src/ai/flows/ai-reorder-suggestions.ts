
'use server';
/**
 * @fileOverview An AI agent that provides reordering suggestions for inventory management.
 *
 * - aiReorderSuggestions - A function that handles the AI-driven reordering suggestions process.
 * - AiReorderSuggestionsInput - The input type for the aiReorderSuggestions function.
 * - AiReorderSuggestionsOutput - The return type for the aiReorderSuggestions function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AiReorderSuggestionsInputSchema = z.object({
  productId: z.string().describe('Unique identifier for the product.').optional(),
  productName: z.string().describe('The name of the product.'),
  currentStockLevel: z.number().int().min(0).describe('The current quantity of the product in stock.'),
  historicalSalesData: z.array(z.object({
    date: z.string().datetime().describe('The date of the sales record in ISO 8601 format.'),
    quantitySold: z.number().int().min(0).describe('The quantity of the product sold on this date.'),
  })).describe('An array of historical sales data for the product.'),
  supplierLeadTimeDays: z.number().int().min(0).describe('The average number of days it takes for a new order from the supplier to arrive.'),
  currentReorderPoint: z.number().int().min(0).describe('The currently set reorder point for the product.').optional(),
  currentSafetyStock: z.number().int().min(0).describe('The currently set safety stock level for the product.').optional(),
});
export type AiReorderSuggestionsInput = z.infer<typeof AiReorderSuggestionsInputSchema>;

const AiReorderSuggestionsOutputSchema = z.object({
  recommendedReorderQuantity: z.number().int().min(0).describe('The suggested quantity of the product to reorder.'),
  recommendedReorderPoint: z.number().int().min(0).describe('The suggested new reorder point for the product.'),
  recommendedSafetyStock: z.number().int().min(0).describe('The suggested new safety stock level for the product.'),
  reasoning: z.string().describe('A detailed explanation for the reorder suggestions, including analysis of sales trends.'),
  stockoutRiskLevel: z.enum(['None', 'Low', 'Medium', 'High']).describe('The estimated risk level of a stockout based on current data and recommendations.'),
  optimalOrderFrequencyDays: z.number().int().min(1).describe('The recommended number of days between placing orders for this product.'),
  estimatedDaysOfSupply: z.number().min(0).describe('The estimated number of days the current stock level will last based on historical sales trends.'),
});
export type AiReorderSuggestionsOutput = z.infer<typeof AiReorderSuggestionsOutputSchema>;

export async function aiReorderSuggestions(input: AiReorderSuggestionsInput): Promise<AiReorderSuggestionsOutput> {
  return aiReorderSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiReorderSuggestionsPrompt',
  input: { schema: AiReorderSuggestionsInputSchema },
  output: { schema: AiReorderSuggestionsOutputSchema },
  prompt: `You are an expert inventory manager and supply chain analyst. Your task is to provide optimal reordering suggestions for a product based on the provided data.
Analyze the historical sales data to identify trends, seasonality, and average daily sales. Consider the current stock level, supplier lead time, and current reorder point/safety stock (if available).

Your goal is to optimize inventory, prevent stockouts, and minimize carrying costs.

Product Information:
- Product Name: {{{productName}}}
- Current Stock Level: {{{currentStockLevel}}}
- Supplier Lead Time: {{{supplierLeadTimeDays}}} days
{{#if currentReorderPoint}}- Current Reorder Point: {{{currentReorderPoint}}}{{/if}}
{{#if currentSafetyStock}}- Current Safety Stock: {{{currentSafetyStock}}}{{/if}}

Historical Sales Data (most recent first):
{{#each historicalSalesData}}
- Date: {{{this.date}}}, Quantity Sold: {{{this.quantitySold}}}
{{/each}}

Based on this information, provide your best recommendations for:
1.  Recommended Reorder Quantity
2.  Recommended Reorder Point
3.  Recommended Safety Stock
4.  A detailed reasoning for your suggestions, including how you analyzed the sales data and other factors.
5.  An assessment of the stockout risk level (None, Low, Medium, High) with your recommendations in place.
6.  The optimal frequency (in days) for placing orders for this product.
7.  The estimated number of days the current stock will last based on your analysis.

Respond in JSON format according to the output schema.`,
});

const aiReorderSuggestionsFlow = ai.defineFlow(
  {
    name: 'aiReorderSuggestionsFlow',
    inputSchema: AiReorderSuggestionsInputSchema,
    outputSchema: AiReorderSuggestionsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  },
);
