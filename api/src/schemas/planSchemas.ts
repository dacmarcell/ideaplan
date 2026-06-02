import { z } from "zod";

export const PlanRequestSchema = z.object({
  text: z.string().min(1).max(5000),
});

export const PlanResponseSchema = z.object({
  plan: z.string(),
});

export type PlanRequest = z.infer<typeof PlanRequestSchema>;
export type PlanResponse = z.infer<typeof PlanResponseSchema>;
