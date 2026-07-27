import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { auth } from "@/lib/auth";
import Community from "@/lib/models/Community";
import Membership from "@/lib/models/Membership";
import { apiSuccess, apiError } from "@/lib/utils";
import mongoose from "mongoose";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// POST /api/communities/[id]/membership - Join community
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return apiError("Authentication required", 401);
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return apiError("Invalid community ID", 400);
    }

    await connectDB();

    const community = await Community.findById(id);
    if (!community) {
      return apiError("Community not found", 404);
    }

    // Check for existing membership
    const existingMembership = await Membership.findOne({
      user: session.user.id,
      community: id,
    });

    if (existingMembership) {
      return apiError("You are already a member of this community", 409);
    }

    // Create membership
    await Membership.create({
      user: session.user.id,
      community: id,
      role: "member",
    });

    // Add user to community members array
    await Community.findByIdAndUpdate(id, {
      $addToSet: { members: session.user.id },
    });

    return apiSuccess(null, "Successfully joined the community", 201);
  } catch (error) {
    console.error("POST /api/communities/[id]/membership error:", error);
    return apiError("Failed to join community", 500);
  }
}

// DELETE /api/communities/[id]/membership - Leave community
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return apiError("Authentication required", 401);
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return apiError("Invalid community ID", 400);
    }

    await connectDB();

    const community = await Community.findById(id);
    if (!community) {
      return apiError("Community not found", 404);
    }

    const membership = await Membership.findOne({
      user: session.user.id,
      community: id,
    });

    if (!membership) {
      return apiError("You are not a member of this community", 400);
    }

    await Membership.findByIdAndDelete(membership._id);

    // Remove user from community members array
    await Community.findByIdAndUpdate(id, {
      $pull: { members: session.user.id },
    });

    return apiSuccess(null, "Successfully left the community");
  } catch (error) {
    console.error("DELETE /api/communities/[id]/membership error:", error);
    return apiError("Failed to leave community", 500);
  }
}
