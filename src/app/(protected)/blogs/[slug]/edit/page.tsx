import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import Blog from "@/lib/models/Blog";
import BlogForm from "@/components/forms/BlogForm";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function EditBlogPage({ params }: PageProps) {
  const session = await auth();
  if (!session) redirect("/login");

  const { slug } = await params;
  await connectDB();

  const blog = await Blog.findOne({ slug }).lean() as any;

  if (!blog) notFound();

  if (blog.author.toString() !== session.user?.id) {
    redirect("/blogs");
  }

  const initialData = {
    _id: blog._id.toString(),
    title: blog.title,
    slug: blog.slug,
    excerpt: blog.excerpt,
    content: blog.content,
    coverImage: blog.coverImage || "",
    tags: blog.tags,
    status: blog.status as "draft" | "published",
  };

  return (
    <div className="container-page">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Edit Blog</h1>
        <p className="text-gray-600">Update your blog post.</p>
      </div>
      <BlogForm initialData={initialData} isEditing />
    </div>
  );
}
