import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { auth } from "@/lib/auth";
import Blog from "@/lib/models/Blog";
import { blogCreateSchema } from "@/lib/validations/blog";
import { apiSuccess, apiError } from "@/lib/utils";

// GET /api/blogs - List published blogs
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "9");
    const search = searchParams.get("search") || "";
    const tag = searchParams.get("tag") || "";

    const query: Record<string, unknown> = { status: "published" };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { excerpt: { $regex: search, $options: "i" } },
      ];
    }

    if (tag) {
      query.tags = tag.toLowerCase();
    }

    const skip = (page - 1) * limit;
    const total = await Blog.countDocuments(query);
    const blogs = await Blog.find(query)
      .populate("author", "name username image")
      .sort({ publishedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    return apiSuccess({
      blogs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("GET /api/blogs error:", error);
    return apiError("Failed to fetch blogs", 500);
  }
}

// POST /api/blogs - Create a new blog
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return apiError("Authentication required", 401);
    }

    await connectDB();

    const body = await request.json();
    const validation = blogCreateSchema.safeParse(body);

    if (!validation.success) {
      const errors: Record<string, string[]> = {};
      validation.error.issues.forEach((issue) => {
        const path = issue.path.join(".");
        if (!errors[path]) errors[path] = [];
        errors[path].push(issue.message);
      });
      return apiError("Validation failed", 400, errors);
    }

    // Check for duplicate slug
    const existingBlog = await Blog.findOne({ slug: validation.data.slug });
    if (existingBlog) {
      return apiError("A blog with this slug already exists", 409);
    }

    const blog = await Blog.create({
      ...validation.data,
      author: session.user.id,
      publishedAt: validation.data.status === "published" ? new Date() : undefined,
    });

    const populated = await Blog.findById(blog._id).populate("author", "name username image");

    return apiSuccess(populated, "Blog created successfully", 201);
  } catch (error) {
    console.error("POST /api/blogs error:", error);
    return apiError("Failed to create blog", 500);
  }
}
