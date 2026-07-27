import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { auth } from "@/lib/auth";
import Blog from "@/lib/models/Blog";
import { blogUpdateSchema } from "@/lib/validations/blog";
import { apiSuccess, apiError } from "@/lib/utils";
import mongoose from "mongoose";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/blogs/[id] - Get single blog
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return apiError("Invalid blog ID", 400);
    }

    await connectDB();

    const blog = await Blog.findById(id)
      .populate("author", "name username image headline")
      .lean();

    if (!blog) {
      return apiError("Blog not found", 404);
    }

    return apiSuccess(blog);
  } catch (error) {
    console.error("GET /api/blogs/[id] error:", error);
    return apiError("Failed to fetch blog", 500);
  }
}

// PATCH /api/blogs/[id] - Update blog (author only)
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return apiError("Authentication required", 401);
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return apiError("Invalid blog ID", 400);
    }

    await connectDB();

    const blog = await Blog.findById(id);
    if (!blog) {
      return apiError("Blog not found", 404);
    }

    if (blog.author.toString() !== session.user.id) {
      return apiError("You can only edit your own blogs", 403);
    }

    const body = await request.json();
    const validation = blogUpdateSchema.safeParse(body);

    if (!validation.success) {
      const errors: Record<string, string[]> = {};
      validation.error.issues.forEach((issue) => {
        const path = issue.path.join(".");
        if (!errors[path]) errors[path] = [];
        errors[path].push(issue.message);
      });
      return apiError("Validation failed", 400, errors);
    }

    // Check slug uniqueness if slug is being updated
    if (validation.data.slug && validation.data.slug !== blog.slug) {
      const slugExists = await Blog.findOne({ slug: validation.data.slug, _id: { $ne: id } });
      if (slugExists) {
        return apiError("A blog with this slug already exists", 409);
      }
    }

    // Set publishedAt if status changed to published
    const updateData: Record<string, unknown> = { ...validation.data };
    if (validation.data.status === "published" && blog.status !== "published") {
      updateData.publishedAt = new Date();
    }

    const updated = await Blog.findByIdAndUpdate(id, updateData, { new: true })
      .populate("author", "name username image");

    return apiSuccess(updated, "Blog updated successfully");
  } catch (error) {
    console.error("PATCH /api/blogs/[id] error:", error);
    return apiError("Failed to update blog", 500);
  }
}

// DELETE /api/blogs/[id] - Delete blog (author only)
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return apiError("Authentication required", 401);
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return apiError("Invalid blog ID", 400);
    }

    await connectDB();

    const blog = await Blog.findById(id);
    if (!blog) {
      return apiError("Blog not found", 404);
    }

    if (blog.author.toString() !== session.user.id) {
      return apiError("You can only delete your own blogs", 403);
    }

    await Blog.findByIdAndDelete(id);

    return apiSuccess(null, "Blog deleted successfully");
  } catch (error) {
    console.error("DELETE /api/blogs/[id] error:", error);
    return apiError("Failed to delete blog", 500);
  }
}
