import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { connectDB } from "@/lib/db";
import Blog from "@/lib/models/Blog";
import BlogCard from "@/components/ui/BlogCard";
import DeleteBlogButton from "./DeleteBlogButton";
import { auth } from "@/lib/auth";
import type { Metadata } from "next";

export const revalidate = 60;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  await connectDB();
  const blog = await Blog.findOne({ slug, status: "published" }).lean();

  if (!blog) return { title: "Blog Not Found" };

  return {
    title: `${(blog as any).title} - TechTalks`,
    description: (blog as any).excerpt,
  };
}

export default async function BlogDetailPage({ params }: PageProps) {
  const { slug } = await params;
  await connectDB();

  const blog = await Blog.findOne({ slug, status: "published" })
    .populate("author", "name username image headline")
    .lean() as any;

  if (!blog) notFound();

  const session = await auth();
  const isAuthor = session?.user?.id === blog.author?._id?.toString();

  // Related posts
  const relatedBlogs = await Blog.find({
    status: "published",
    _id: { $ne: blog._id },
    tags: { $in: blog.tags },
  })
    .populate("author", "name username image")
    .limit(2)
    .lean();

  const readingTime = Math.ceil(blog.content.split(" ").length / 200);

  return (
    <article className="container-page">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          <div className="flex flex-wrap gap-2 mb-4">
            {blog.tags.map((tag: string) => (
              <Link
                key={tag}
                href={`/blogs?tag=${tag}`}
                className="text-xs font-medium bg-primary-50 text-primary-700 px-2.5 py-1 rounded-full hover:bg-primary-100"
              >
                {tag}
              </Link>
            ))}
          </div>

          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">{blog.title}</h1>

          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <Link href={`/profile/${blog.author.username}`} className="flex items-center gap-3">
                {blog.author.image && (
                  <Image
                    src={blog.author.image}
                    alt={blog.author.name}
                    width={40}
                    height={40}
                    className="rounded-full"
                  />
                )}
                <div>
                  <p className="font-medium text-gray-900">{blog.author.name}</p>
                  <p className="text-sm text-gray-500">{blog.author.headline || "Developer"}</p>
                </div>
              </Link>
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span>{new Date(blog.publishedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</span>
              <span>{readingTime} min read</span>
            </div>
          </div>

          {/* Author actions */}
          {isAuthor && (
            <div className="flex gap-3 mt-4 pt-4 border-t">
              <Link
                href={`/blogs/${slug}/edit`}
                className="px-4 py-2 bg-primary-50 text-primary-700 rounded-lg text-sm font-medium hover:bg-primary-100 transition"
              >
                Edit Blog
              </Link>
              <DeleteBlogButton blogId={blog._id.toString()} />
            </div>
          )}
        </header>

        {/* Cover Image */}
        {blog.coverImage && (
          <div className="relative w-full h-64 lg:h-96 rounded-xl overflow-hidden mb-8">
            <Image
              src={blog.coverImage}
              alt={blog.title}
              fill
              className="object-cover"
              priority
            />
          </div>
        )}

        {/* Content */}
        <div className="prose prose-lg max-w-none mb-12">
          <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">{blog.content}</div>
        </div>

        {/* Related Posts */}
        {relatedBlogs.length > 0 && (
          <section className="border-t pt-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Related Posts</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {relatedBlogs.map((related: any) => (
                <BlogCard
                  key={related._id.toString()}
                  title={related.title}
                  slug={related.slug}
                  excerpt={related.excerpt}
                  coverImage={related.coverImage}
                  tags={related.tags}
                  author={related.author}
                  publishedAt={related.publishedAt?.toISOString()}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
