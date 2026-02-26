'use server';
/**
 * @fileOverview Provides an AI-generated daily summary of sales performance, inventory status, and key operational insights.
 *
 * - aiBusinessSummary - A function that orchestrates the generation of a business summary.
 * - AiBusinessSummaryInput - The input type for the aiBusinessSummary function.
 * - AiBusinessSummaryOutput - The return type for the aiBusinessSummary function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AiBusinessSummaryInputSchema = z.object({
  date: z.string().describe('The date for which the business summary is requested (e.g., "YYYY-MM-DD").'),
  totalRevenueToday: z.number().describe('The total revenue generated today.'),
  numberOfTransactionsToday: z.number().describe('The total number of sales transactions completed today.'),
  topSellingProductToday: z.string().optional().describe('The name of the top-selling product today, if any.'),
  lowStockItems: z.array(z.string()).describe('A list of product names that are currently low in stock.'),
  outOfStockItems: z.array(z.string()).describe('A list of product names that are currently out of stock.'),
  totalInventoryValue: z.number().describe('The total monetary value of all inventory currently on hand.'),
  newCustomerCountToday: z.number().describe('The number of new customers acquired today.'),
  operationalNotes: z.string().optional().describe('Any significant operational events or notes for the day.'),
});
export type AiBusinessSummaryInput = z.infer<typeof AiBusinessSummaryInputSchema>;

const AiBusinessSummaryOutputSchema = z.string().describe('A comprehensive, AI-generated summary of the business health, including sales, inventory, and operational insights.');
export type AiBusinessSummaryOutput = z.infer<typeof AiBusinessSummaryOutputSchema>;

export async function aiBusinessSummary(input: AiBusinessSummaryInput): Promise<AiBusinessSummaryOutput> {
  return aiBusinessSummaryFlow(input);
}

const aiBusinessSummaryPrompt = ai.definePrompt({
  name: 'aiBusinessSummaryPrompt',
  input: { schema: AiBusinessSummaryInputSchema },
  output: { schema: AiBusinessSummaryOutputSchema },
  prompt: `You are a business analyst creating a daily summary report for a business owner. Your goal is to provide a concise yet comprehensive overview of the business's performance for the day.

Date: {{{date}}}

--- Sales Performance ---
Total Revenue Today: $X.XX {{totalRevenueToday}}
Number of Transactions Today: X {{numberOfTransactionsToday}}
{{#if topSellingProductToday}}
Top-Selling Product Today: {{{topSellingProductToday}}}
{{/if}}
New Customers Acquired Today: X {{newCustomerCountToday}}

--- Inventory Status ---
Total Inventory Value: $X.XX {{totalInventoryValue}}
{{#if lowStockItems}}
Low Stock Items: {{#each lowStockItems}} - {{{this}}}{{/each}}
{{else}}
No items are currently low in stock.
{{/if}}
{{#if outOfStockItems}}
Out of Stock Items: {{#each outOfStockItems}} - {{{this}}}{{/each}}
{{else}}
No items are currently out of stock.
{{/if}}

--- Operational Insights ---
{{#if operationalNotes}}
Notes: {{{operationalNotes}}}
{{else}}
No specific operational notes for today.
{{/if}}

Based on the above data, provide a concise daily business summary. Highlight key successes, areas for attention (like low stock), and overall operational health. The summary should be easy to read and inform quick decision-making.`,
});

const aiBusinessSummaryFlow = ai.defineFlow(
  {
    name: 'aiBusinessSummaryFlow',
    inputSchema: AiBusinessSummaryInputSchema,
    outputSchema: AiBusinessSummaryOutputSchema,
  },
  async (input) => {
    const { output } = await aiBusinessSummaryPrompt(input);
    return output!;
  }
);
