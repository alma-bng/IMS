
"use server";

import { aiReorderSuggestions, type AiReorderSuggestionsInput } from "@/ai/flows/ai-reorder-suggestions";
import { products, sales } from "@/lib/data";
import { z } from "zod";

const productIdSchema = z.string().min(1, "Product ID is required");

export async function getReorderSuggestion(productId: string) {
  try {
    const validatedProductId = productIdSchema.parse(productId);

    const product = products.find(p => p.id === validatedProductId);
    if (!product) {
      throw new Error("Product not found");
    }

    const historicalSalesData = sales
      .filter(s => s.productId === validatedProductId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) // Most recent first
      .slice(0, 50) // Limit to the last 50 sales for this product
      .map(s => ({
        date: s.date,
        quantitySold: s.quantity,
      }));

    if (historicalSalesData.length === 0) {
      return {
        error: "No historical sales data available for this product to generate a suggestion."
      }
    }

    const input: AiReorderSuggestionsInput = {
      productName: product.name,
      currentStockLevel: product.stock,
      historicalSalesData,
      supplierLeadTimeDays: Math.floor(Math.random() * 5) + 3, // Mock lead time between 3-7 days
    };

    const suggestion = await aiReorderSuggestions(input);
    return { suggestion };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { error: "Invalid product ID." };
    }
    return { error: error instanceof Error ? error.message : "An unknown error occurred." };
  }
}
