'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting similar existing products
 * for multiple new products in a single call.
 *
 * - homogenizeMultipleProductsData - A function that handles the product homogenization process for a batch of products.
 * - HomogenizeMultipleProductsDataInput - The input type for the function.
 * - HomogenizeMultipleProductsDataOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const HomogenizeMultipleProductsDataInputSchema = z.object({
  newProductDescriptions: z
    .array(z.string())
    .describe('The descriptions of the new products from the client template.'),
  existingProductDescriptions: z
    .array(z.string())
    .describe('A list of descriptions of existing products in the system.'),
});
export type HomogenizeMultipleProductsDataInput = z.infer<
  typeof HomogenizeMultipleProductsDataInputSchema
>;

const SuggestionSchema = z.object({
    originalNewProductDescription: z.string().describe('The original new product description that was evaluated.'),
    suggestedExistingProduct: z
      .string()
      .describe(
        'The description of the most similar existing product in the system, or null if no suitable match is found.'
      )
      .nullable(),
  });

const HomogenizeMultipleProductsDataOutputSchema = z.object({
  suggestions: z.array(SuggestionSchema).describe('A list of suggestions, one for each new product description provided in the input.')
});

export type HomogenizeMultipleProductsDataOutput = z.infer<
  typeof HomogenizeMultipleProductsDataOutputSchema
>;

export async function homogenizeMultipleProductsData(
  input: HomogenizeMultipleProductsDataInput
): Promise<HomogenizeMultipleProductsDataOutput> {
  return homogenizeMultipleProductsDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'homogenizeMultipleProductsDataPrompt',
  input: {schema: HomogenizeMultipleProductsDataInputSchema},
  output: {schema: HomogenizeMultipleProductsDataOutputSchema},
  prompt: `You are an expert in product matching. For each new product description provided, identify the existing product from the list that is most similar.

New product descriptions to evaluate:
{{#each newProductDescriptions}}- {{{this}}}
{{/each}}

List of existing product descriptions to match against:
{{#each existingProductDescriptions}}- {{{this}}}
{{/each}}

Return a list of suggestions. Each suggestion must correspond to one of the new product descriptions in the original order. For each, provide the original description and the best match you found from the existing products list. If no suitable match is found for a given new product, return null for its suggestion.
`,
});

const homogenizeMultipleProductsDataFlow = ai.defineFlow(
  {
    name: 'homogenizeMultipleProductsDataFlow',
    inputSchema: HomogenizeMultipleProductsDataInputSchema,
    outputSchema: HomogenizeMultipleProductsDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
