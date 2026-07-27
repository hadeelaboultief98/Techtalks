import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { connectDB } from "@/lib/db";
import Community from "@/lib/models/Community";
import Blog from "@/lib/models/Blog";
import BlogCard from "@/components/ui/BlogCard";
import JoinLeaveButton from "./JoinLeaveButton";
import { auth } from "@/lib/auth";
import Membership from "@/lib/models/Membership";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function CommunityDetailPage({ params }: PageProps) {
  const { slug } = await params;
  await connectDB();

  const community = await Community.findOne({ slug })
    .populate("createdBy", "name username image")
    .populate("members", "name username image headline")
    .lean() as any;

  if (!community) notFound();

  const session = await auth();
  const isMember = session?.user?.id
    ? community.members.some((m: any) => m._id.toString() === session.user!.id)
    : false;

  // Related blogs
  const relatedBlogs = await Blog.find({
    status: "published",
    tags: { $regex: community.slug.replace(/-/g, "|"), $options: "i" },
  })
    .populate("author", "name username image")
    .limit(4)
    .lean();

  return (
    <div className="container-page">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl p-8 shadow-sm border mb-8">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <span className="text-xs font-semibold bg-primary-50 text-primary-700 px-2.5 py-1 rounded-full">
                {community.category}
              </span>
              <h1 className="text-3xl font-bold text-gray-900 mt-3 mb-2">{community.name}</h1>
              <p className="text-gray-600 max-w-2xl">{community.description}</p>
              <p className="text-sm text-gray-500 mt-3">
                {community.members.length} member{community.members.length !== 1 ? "s" : ""}
              </p>
            </div>
            <JoinLeaveButton
              communityId={community._id.toString()}
              isMember={isMember}
              isAuthenticated={!!session}
            />
          </div>
        </div>

        {/* Members */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Members</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {community.members.slice(0, 8).map((member: any) => (
              <Link
                key={member._id.toString()}
                href={`/profile/${member.username}`}
                className="flex items-center gap-3 bg-white p-3 rounded-lg border hover:shadow-sm transition"
              >
                {member.image && (
                  <Image src={member.image} alt={member.name} width={32} height={32} className="rounded-full" />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{member.name}</p>
                  <p className="text-xs text-gray-500 truncate">@{member.username}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Related Blogs */}
        {relatedBlogs.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Related Blogs</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {relatedBlogs.map((blog: any) => (
                <BlogCard
                  key={blog._id.toString()}
                  title={blog.title}
                  slug={blog.slug}
                  excerpt={blog.excerpt}
                  coverImage={blog.coverImage}
                  tags={blog.tags}
                  author={blog.author}
                  publishedAt={blog.publishedAt?.toISOString()}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
