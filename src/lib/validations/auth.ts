import { z } from "zod";

export const loginAccessSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  acceptTerms: z
    .boolean()
    .refine((val) => val === true, {
      message: "You must accept the terms and conditions",
    }),
});

export type LoginAccessFormData = z.infer<typeof loginAccessSchema>;
