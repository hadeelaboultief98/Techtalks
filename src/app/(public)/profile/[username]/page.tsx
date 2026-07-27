import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import Blog from "@/lib/models/Blog";
import Membership from "@/lib/models/Membership";
import BlogCard from "@/components/ui/BlogCard";
import { auth } from "@/lib/auth";

interface PageProps {
  params: Promise<{ username: string }>;
}

export default async function ProfilePage({ params }: PageProps) {
  const { username } = await params;
  await connectDB();

  const user = await User.findOne({ username })
    .select("-providerIds")
    .lean() as any;

  if (!user) notFound();

  const session = await auth();
  const isOwner = session?.user?.id === user._id.toString();

  // Fetch authored blogs
  const blogs = await Blog.find({ author: user._id, status: "published" })
    .populate("author", "name username image")
    .sort({ publishedAt: -1 })
    .lean();

  // Fetch communities
  const memberships = await Membership.find({ user: user._id })
    .populate("community", "name slug category")
    .lean();

  return (
    <div className="container-page">
      <div className="max-w-4xl mx-auto">
        {/* Profile Header */}
        <div className="bg-white rounded-xl p-8 shadow-sm border mb-8">
          <div className="flex flex-col md:flex-row items-start gap-6">
            {user.image && (
              <Image
                src={user.image}
                alt={user.name}
                width={96}
                height={96}
                className="rounded-full"
              />
            )}
            <div className="flex-1">
              <div className="flex items-start justify-between flex-wrap gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
                  <p className="text-gray-500">@{user.username}</p>
                  {user.headline && (
                    <p className="text-primary-600 font-medium mt-1">{user.headline}</p>
                  )}
                </div>
                {isOwner && (
                  <Link
                    href="/profile/edit"
                    className="px-4 py-2 bg-primary-50 text-primary-700 rounded-lg text-sm font-medium hover:bg-primary-100 transition"
                  >
                    Edit Profile
                  </Link>
                )}
              </div>

              {user.bio && <p className="text-gray-600 mt-4">{user.bio}</p>}

              {/* Skills */}
              {user.skills && user.skills.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {user.skills.map((skill: string) => (
                    <span key={skill} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
                      {skill}
                    </span>
                  ))}
                </div>
              )}

              {/* Social Links */}
              <div className="flex gap-4 mt-4">
                {user.githubUrl && (
                  <a href={user.githubUrl} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-gray-900 transition">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                  </a>
                )}
                {user.linkedinUrl && (
                  <a href={user.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-blue-600 transition">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Communities */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Communities</h2>
          {memberships.length > 0 ? (
            <div className="flex flex-wrap gap-3">
              {memberships.map((m: any) => (
                <Link
                  key={m._id.toString()}
                  href={`/communities/${m.community?.slug}`}
                  className="bg-white border px-4 py-2 rounded-lg text-sm font-medium text-gray-700 hover:border-primary-300 transition"
                >
                  {m.community?.name}
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 bg-gray-50 p-6 rounded-lg text-center">
              Not a member of any community yet.
            </p>
          )}
        </section>

        {/* Blogs */}
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Published Blogs</h2>
          {blogs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {blogs.map((blog: any) => (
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
          ) : (
            <p className="text-gray-500 bg-gray-50 p-6 rounded-lg text-center">
              No blogs published yet.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
