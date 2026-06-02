import { z } from 'zod'

export const PlanResponseSchema = z.object({
  plan: z.string(),
})

export type PlanResponse = z.infer<typeof PlanResponseSchema>
