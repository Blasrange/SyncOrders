'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting similar existing products
 * when a new product from a client's template is not found in the system.
 *
 * - homogenizeProductData - A function that handles the product homogenization process.
 * - HomogenizeProductDataInput - The input type for the homogenizeProductData function.
 * - HomogenizeProductDataOutput - The return type for the homogenizeProductData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const HomogenizeProductDataInputSchema = z.object({
  newProductDescription: z
    .string()
    .describe('The description of the new product from the client template.'),
  existingProductDescriptions: z
    .array(z.string())
    .describe('A list of descriptions of existing products in the system.'),
});
export type HomogenizeProductDataInput = z.infer<
  typeof HomogenizeProductDataInputSchema
>;

const HomogenizeProductDataOutputSchema = z.object({
  suggestedExistingProduct: z
    .string()
    .describe(
      'The description of the most similar existing product in the system, or null if no suitable match is found.'
    )
    .nullable(),
});
export type HomogenizeProductDataOutput = z.infer<
  typeof HomogenizeProductDataOutputSchema
>;

export async function homogenizeProductData(
  input: HomogenizeProductDataInput
): Promise<HomogenizeProductDataOutput> {
  return homogenizeProductDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'homogenizeProductDataPrompt',
  input: {schema: HomogenizeProductDataInputSchema},
  output: {schema: HomogenizeProductDataOutputSchema},
  prompt: `You are an expert in product matching. Given a new product description and a list of existing product descriptions, identify the existing product that is most similar to the new product.\n\nNew product description: {{{newProductDescription}}}\n\nExisting product descriptions:\n{{#each existingProductDescriptions}}- {{{this}}}\n{{/each}}\n\nIf no suitable match is found, return null.\n`,
});

const homogenizeProductDataFlow = ai.defineFlow(
  {
    name: 'homogenizeProductDataFlow',
    inputSchema: HomogenizeProductDataInputSchema,
    outputSchema: HomogenizeProductDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
