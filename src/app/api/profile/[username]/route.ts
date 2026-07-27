import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import Blog from "@/lib/models/Blog";
import Membership from "@/lib/models/Membership";
import { apiSuccess, apiError } from "@/lib/utils";

interface RouteParams {
  params: Promise<{ username: string }>;
}

// GET /api/profile/[username] - Public profile
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { username } = await params;

    if (!username || username.length < 3) {
      return apiError("Invalid username", 400);
    }

    await connectDB();

    const user = await User.findOne({ username })
      .select("-providerIds -email")
      .lean();

    if (!user) {
      return apiError("User not found", 404);
    }

    // Get user blogs
    const blogs = await Blog.find({ author: user._id, status: "published" })
      .select("title slug excerpt tags publishedAt coverImage")
      .sort({ publishedAt: -1 })
      .limit(10)
      .lean();

    // Get user memberships
    const memberships = await Membership.find({ user: user._id })
      .populate("community", "name slug category image")
      .lean();

    return apiSuccess({
      user,
      blogs,
      communities: memberships.map((m) => m.community),
    });
  } catch (error) {
    console.error("GET /api/profile/[username] error:", error);
    return apiError("Failed to fetch profile", 500);
  }
}
