import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { auth } from "@/lib/auth";
import User from "@/lib/models/User";
import { profileUpdateSchema } from "@/lib/validations/profile";
import { apiSuccess, apiError } from "@/lib/utils";

// PATCH /api/profile - Update current user profile
export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return apiError("Authentication required", 401);
    }

    await connectDB();

    const body = await request.json();
    const validation = profileUpdateSchema.safeParse(body);

    if (!validation.success) {
      const errors: Record<string, string[]> = {};
      validation.error.issues.forEach((issue) => {
        const path = issue.path.join(".");
        if (!errors[path]) errors[path] = [];
        errors[path].push(issue.message);
      });
      return apiError("Validation failed", 400, errors);
    }

    // Check username uniqueness
    if (validation.data.username) {
      const existingUser = await User.findOne({
        username: validation.data.username,
        _id: { $ne: session.user.id },
      });
      if (existingUser) {
        return apiError("Username is already taken", 409);
      }
    }

    const updated = await User.findByIdAndUpdate(
      session.user.id,
      { ...validation.data },
      { new: true }
    ).select("-providerIds");

    if (!updated) {
      return apiError("User not found", 404);
    }

    return apiSuccess(updated, "Profile updated successfully");
  } catch (error) {
    console.error("PATCH /api/profile error:", error);
    return apiError("Failed to update profile", 500);
  }
}
