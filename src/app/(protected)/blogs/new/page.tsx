import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import BlogForm from "@/components/forms/BlogForm";

export const metadata = {
  title: "Create Blog - TechTalks",
  description: "Write and publish a new technical blog.",
};

export default async function NewBlogPage() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="container-page">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Create New Blog</h1>
        <p className="text-gray-600">Share your knowledge with the developer community.</p>
      </div>
      <BlogForm />
    </div>
  );
}
