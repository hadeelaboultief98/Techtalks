import { z } from "zod";

export const communityCreateSchema = z.object({
  name: z
    .string()
    .min(3, "Name must be at least 3 characters")
    .max(50, "Name must be less than 50 characters")
    .trim(),
  slug: z
    .string()
    .min(3, "Slug must be at least 3 characters")
    .max(50, "Slug must be less than 50 characters")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase with hyphens only")
    .trim(),
  description: z
    .string()
    .min(20, "Description must be at least 20 characters")
    .max(500, "Description must be less than 500 characters")
    .trim(),
  category: z.enum(
    ["frontend", "backend", "fullstack", "devops", "mobile", "ai-ml", "design", "other"],
    { errorMap: () => ({ message: "Please select a valid category" }) }
  ),
  image: z
    .string()
    .url("Must be a valid URL")
    .optional()
    .or(z.literal("")),
});

export type CommunityCreateFormData = z.infer<typeof communityCreateSchema>;
