import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { auth } from "@/lib/auth";
import Community from "@/lib/models/Community";
import Membership from "@/lib/models/Membership";
import { communityCreateSchema } from "@/lib/validations/community";
import { apiSuccess, apiError } from "@/lib/utils";

// GET /api/communities - List all communities
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") || "";
    const search = searchParams.get("search") || "";

    const query: Record<string, unknown> = {};

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const communities = await Community.find(query)
      .populate("createdBy", "name username image")
      .sort({ createdAt: -1 })
      .lean();

    return apiSuccess(communities);
  } catch (error) {
    console.error("GET /api/communities error:", error);
    return apiError("Failed to fetch communities", 500);
  }
}

// POST /api/communities - Create a community
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return apiError("Authentication required", 401);
    }

    await connectDB();

    const body = await request.json();
    const validation = communityCreateSchema.safeParse(body);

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
    const existing = await Community.findOne({ slug: validation.data.slug });
    if (existing) {
      return apiError("A community with this slug already exists", 409);
    }

    const community = await Community.create({
      ...validation.data,
      createdBy: session.user.id,
      members: [session.user.id],
    });

    // Create membership for creator
    await Membership.create({
      user: session.user.id,
      community: community._id,
      role: "admin",
    });

    return apiSuccess(community, "Community created successfully", 201);
  } catch (error) {
    console.error("POST /api/communities error:", error);
    return apiError("Failed to create community", 500);
  }
}
