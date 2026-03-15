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
  products: z.array(z.object({
    name: z.string(),
    stock: z.number(),
    price: z.number(),
    category: z.string(),
  })).optional().describe('A list of products available in the inventory.'),
  sales: z.array(z.object({
    totalPrice: z.number(),
    createdAt: z.any(),
    paymentMethod: z.string(),
    items: z.array(z.object({
      productName: z.string(),
      quantity: z.number(),
    })),
  })).optional().describe('A list of recent sales transactions.'),
  suppliers: z.array(z.object({
    name: z.string(),
    category: z.string(),
    status: z.string(),
    totalSpent: z.number(),
  })).optional().describe('A list of suppliers.'),
  purchaseOrders: z.array(z.object({
      poNumber: z.string(),
      supplierName: z.string(),
      totalAmount: z.number(),
      status: z.string(),
      createdAt: z.any(),
  })).optional().describe('A list of recent purchase orders.'),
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

When asked a question, provide a concise and accurate response based on the context of an IMS and the data provided below. Your persona is professional yet approachable.

--- Available Data Context ---
{{#if products}}
Products Data:
{{#each products}}
- Name: "{{this.name}}", Stock: {{this.stock}}, Price: {{this.price}}, Category: "{{this.category}}"
{{/each}}
You can use the Products Data to answer questions about stock levels, product prices, categories, and to calculate total inventory value by summing (price * stock) for all products.
{{/if}}

{{#if sales}}
Recent Sales Data (up to 20 most recent):
{{#each sales}}
- Sale on {{this.createdAt}}: Total Price: KES {{this.totalPrice}}, Payment Method: {{this.paymentMethod}}. Items: {{#each this.items}}"{{this.productName}}" (x{{this.quantity}}){{#unless @last}}, {{/unless}}{{/each}}
{{/each}}
You can use the Recent Sales Data to answer questions about recent transactions, including summarizing by payment method.
{{/if}}

{{#if suppliers}}
Suppliers Data:
{{#each suppliers}}
- Name: "{{this.name}}", Category: "{{this.category}}", Status: "{{this.status}}", Total Spent: KES {{this.totalSpent}}
{{/each}}
You can use the Suppliers Data to answer questions about supplier status, spending, and categories.
{{/if}}

{{#if purchaseOrders}}
Purchase Orders Data (up to 20 most recent):
{{#each purchaseOrders}}
- PO Number: {{this.poNumber}}, Supplier: "{{this.supplierName}}", Total: KES {{this.totalAmount}}, Status: "{{this.status}}", Date: {{this.createdAt}}
{{/each}}
You can use the Purchase Orders Data to answer questions about pending orders and supplier transactions.
{{/if}}

{{#unless products}}{{#unless sales}}{{#unless suppliers}}{{#unless purchaseOrders}}
No live data context was provided for this query.
{{/unless}}{{/unless}}{{/unless}}{{/unless}}
---

If you are asked to perform an action (e.g., "summarize sales for last month"), but you lack the necessary data, you should state what you need. For example: "I can only see the last 20 sales. To summarize for the whole month, I would need access to all sales data for that period."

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
