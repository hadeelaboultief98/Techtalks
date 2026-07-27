import { Suspense } from "react";
import { connectDB } from "@/lib/db";
import Blog from "@/lib/models/Blog";
import BlogCard from "@/components/ui/BlogCard";
import { BlogCardSkeleton } from "@/components/ui/Skeleton";
import BlogFilters from "./BlogFilters";

export const revalidate = 60; // ISR: revalidate every 60 seconds

export const metadata = {
  title: "Blogs - TechTalks",
  description: "Discover technical blogs from developers around the world.",
};

async function BlogList({ search, tag }: { search?: string; tag?: string }) {
  await connectDB();

  const query: Record<string, unknown> = { status: "published" };

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: "i" } },
      { excerpt: { $regex: search, $options: "i" } },
    ];
  }

  if (tag) {
    query.tags = tag.toLowerCase();
  }

  const blogs = await Blog.find(query)
    .populate("author", "name username image")
    .sort({ publishedAt: -1 })
    .lean();

  if (blogs.length === 0) {
    return (
      <div className="text-center py-16 bg-white rounded-xl">
        <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
        </svg>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No blogs found</h3>
        <p className="text-gray-500">Try adjusting your search or filter criteria.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
          readingTime={Math.ceil(blog.content.split(" ").length / 200)}
        />
      ))}
    </div>
  );
}

export default async function BlogsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; tag?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="container-page">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Developer Blogs</h1>
        <p className="text-gray-600">Discover insights, tutorials, and stories from our community.</p>
      </div>

      <BlogFilters />

      <Suspense
        fallback={
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <BlogCardSkeleton key={i} />
            ))}
          </div>
        }
      >
        <BlogList search={params.search} tag={params.tag} />
      </Suspense>
    </div>
  );
}
