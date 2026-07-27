import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import ProfileForm from "@/components/forms/ProfileForm";

export const metadata = {
  title: "Edit Profile - TechTalks",
  description: "Update your developer profile.",
};

export default async function EditProfilePage() {
  const session = await auth();
  if (!session) redirect("/login");

  await connectDB();
  const user = await User.findById(session.user?.id)
    .select("-providerIds")
    .lean() as any;

  if (!user) redirect("/login");

  const initialData = {
    name: user.name || "",
    username: user.username || "",
    headline: user.headline || "",
    bio: user.bio || "",
    skills: user.skills || [],
    githubUrl: user.githubUrl || "",
    linkedinUrl: user.linkedinUrl || "",
  };

  return (
    <div className="container-page">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Edit Profile</h1>
        <p className="text-gray-600">Keep your developer profile up to date.</p>
      </div>
      <ProfileForm initialData={initialData} />
    </div>
  );
}
