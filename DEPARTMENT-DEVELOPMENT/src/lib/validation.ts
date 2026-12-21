import { z } from "zod";
export const usernameSchema=z.string().min(3).max(24).regex(/^[a-zA-Z0-9_]+$/);
export const productDraftSchema=z.object({title:z.string().trim().min(3).max(100),description:z.string().trim().min(20).max(10000),primaryPrefix:z.string().min(1),additionalPrefixes:z.array(z.string()).max(10),priceKopecks:z.number().int().nonnegative()});
export const orderCreateSchema=z.object({productIds:z.array(z.string().cuid()).min(1).max(50),idempotencyKey:z.string().min(16).max(128)});
