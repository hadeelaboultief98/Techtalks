import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import Community from "@/lib/models/Community";
import { apiSuccess, apiError } from "@/lib/utils";
import mongoose from "mongoose";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/communities/[id]
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return apiError("Invalid community ID", 400);
    }

    await connectDB();

    const community = await Community.findById(id)
      .populate("createdBy", "name username image")
      .populate("members", "name username image headline")
      .lean();

    if (!community) {
      return apiError("Community not found", 404);
    }

    return apiSuccess(community);
  } catch (error) {
    console.error("GET /api/communities/[id] error:", error);
    return apiError("Failed to fetch community", 500);
  }
}
