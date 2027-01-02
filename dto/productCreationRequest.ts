
import { z } from "zod";

const ProductCreatiionRequestSchema = z.object({

  sku: z.string({
    error: "SKU is invalid"
  }).min(1, {
    error: "SKU is required"
  }),

  name: z.string({
    error: "Product name is invalid"
  }).min(1, {
    error: "Product name is required"
  }),

  altNames: z.array(z.string()).default([]),

  description: z.string().default(""),

  price: z.number(),

  compareAtPrice: z.number().default(0),

  countdown: z.string({
    error: "Countdown must be a valid date"
  }).optional(),

  category: z.string().optional(),

  brand: z.string().optional(),

  mediaIDs: z.array(z.string()).default([]),

});

export default ProductCreatiionRequestSchema;
