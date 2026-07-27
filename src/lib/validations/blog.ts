import { z } from "zod";

export const blogCreateSchema = z.object({
  title: z
    .string()
    .min(5, "Title must be at least 5 characters")
    .max(150, "Title must be less than 150 characters")
    .trim(),
  slug: z
    .string()
    .min(3, "Slug must be at least 3 characters")
    .max(150, "Slug must be less than 150 characters")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase with hyphens only")
    .trim(),
  excerpt: z
    .string()
    .min(20, "Excerpt must be at least 20 characters")
    .max(300, "Excerpt must be less than 300 characters")
    .trim(),
  content: z
    .string()
    .min(100, "Content must be at least 100 characters")
    .trim(),
  coverImage: z
    .string()
    .url("Must be a valid URL")
    .optional()
    .or(z.literal("")),
  tags: z
    .array(z.string().min(1).max(30))
    .min(1, "At least one tag is required")
    .max(5, "Maximum 5 tags allowed"),
  status: z.enum(["draft", "published"], {
    errorMap: () => ({ message: "Status must be draft or published" }),
  }),
});

export const blogUpdateSchema = blogCreateSchema.partial();

export type BlogCreateFormData = z.infer<typeof blogCreateSchema>;
export type BlogUpdateFormData = z.infer<typeof blogUpdateSchema>;
