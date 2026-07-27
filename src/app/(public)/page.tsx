import Link from "next/link";
import { connectDB } from "@/lib/db";
import Blog from "@/lib/models/Blog";
import Community from "@/lib/models/Community";
import User from "@/lib/models/User";
import BlogCard from "@/components/ui/BlogCard";
import CommunityCard from "@/components/ui/CommunityCard";

export default async function HomePage() {
  await connectDB();

  // Fetch stats
  const [totalUsers, totalBlogs, totalCommunities] = await Promise.all([
    User.countDocuments(),
    Blog.countDocuments({ status: "published" }),
    Community.countDocuments(),
  ]);

  // Fetch recent blogs
  const recentBlogs = await Blog.find({ status: "published" })
    .populate("author", "name username image")
    .sort({ publishedAt: -1 })
    .limit(3)
    .lean();

  // Fetch featured communities
  const featuredCommunities = await Community.find()
    .sort({ createdAt: -1 })
    .limit(3)
    .lean();

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-3xl">
            <h1 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
              Where Developers<br />Share & Grow
            </h1>
            <p className="text-lg lg:text-xl text-primary-100 mb-8 leading-relaxed">
              Join a thriving community of developers. Publish technical blogs, connect
              with specialized communities, and build your developer profile.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/blogs"
                className="bg-white text-primary-700 px-6 py-3 rounded-lg font-semibold hover:bg-primary-50 transition-colors"
              >
                Explore Blogs
              </Link>
              <Link
                href="/communities"
                className="border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/10 transition-colors"
              >
                Browse Communities
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-white border-b">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <p className="text-3xl font-bold text-primary-600">{totalUsers}+</p>
              <p className="text-gray-600 mt-1">Developers</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-primary-600">{totalBlogs}+</p>
              <p className="text-gray-600 mt-1">Published Blogs</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-primary-600">{totalCommunities}+</p>
              <p className="text-gray-600 mt-1">Communities</p>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Blogs */}
      <section className="container-page">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Recent Blogs</h2>
          <Link href="/blogs" className="text-primary-600 font-medium hover:text-primary-700">
            View all &rarr;
          </Link>
        </div>
        {recentBlogs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentBlogs.map((blog: any) => (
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
          <div className="text-center py-12 bg-gray-50 rounded-xl">
            <p className="text-gray-500">No blogs published yet. Be the first to write!</p>
            <Link href="/blogs/new" className="text-primary-600 font-medium mt-2 inline-block">
              Write a Blog
            </Link>
          </div>
        )}
      </section>

      {/* Featured Communities */}
      <section className="container-page bg-gray-50">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Featured Communities</h2>
          <Link href="/communities" className="text-primary-600 font-medium hover:text-primary-700">
            View all &rarr;
          </Link>
        </div>
        {featuredCommunities.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredCommunities.map((community: any) => (
              <CommunityCard
                key={community._id.toString()}
                name={community.name}
                slug={community.slug}
                description={community.description}
                category={community.category}
                memberCount={community.members?.length || 0}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-xl">
            <p className="text-gray-500">No communities yet. Start one today!</p>
          </div>
        )}
      </section>
    </div>
  );
}
