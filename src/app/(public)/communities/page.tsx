import { connectDB } from "@/lib/db";
import Community from "@/lib/models/Community";
import CommunitiesClient from "./CommunitiesClient";

export const metadata = {
  title: "Communities - TechTalks",
  description: "Browse and join developer communities.",
};

export default async function CommunitiesPage() {
  await connectDB();

  const communities = await Community.find()
    .populate("createdBy", "name username image")
    .sort({ createdAt: -1 })
    .lean();

  const serialized = communities.map((c: any) => ({
    _id: c._id.toString(),
    name: c.name,
    slug: c.slug,
    description: c.description,
    category: c.category,
    image: c.image || null,
    memberCount: c.members?.length || 0,
    members: c.members?.map((m: any) => m.toString()) || [],
  }));

  return (
    <div className="container-page">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Communities</h1>
        <p className="text-gray-600">Find your tribe. Join communities that match your interests.</p>
      </div>
      <CommunitiesClient communities={serialized} />
    </div>
  );
}
