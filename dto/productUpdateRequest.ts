
import { z } from "zod";

const ProductUpdateRequestSchema = z.object({

  sku: z.string({
    error: "SKU is invalid"
  }).min(1, {
    error: "SKU is required"
  }).nullable().default(null).optional(),

  name: z.string({
    error: "Product name is invalid"
  }).min(1, {
    error: "Product name is required"
  }).nullable().default(null).optional(),

  altNames: z.array(z.string())
    .nullable()
    .default(null).optional(),

  description: z.string()
    .nullable()
    .default(null).optional(),

  price: z.number()
    .nullable()
    .default(null).optional(),

  compareAtPrice: z.number()
    .nullable()
    .default(null).optional(),

  countdown: z.string({
    error: "Countdown must be a valid date"
  }).nullable().default(null).optional(),

  category: z.string()
    .nullable()
    .default(null).optional(),

  brand: z.string()
    .nullable()
    .default(null).optional(),

  mediaIDs: z.array(z.string())
    .nullable()
    .default(null).optional(),

});

export default ProductUpdateRequestSchema;
