import Link from "next/link";

export default function BlogNotFound() {
  return (
    <div className="container-page flex flex-col items-center justify-center min-h-[50vh] text-center">
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Blog Not Found</h2>
      <p className="text-gray-600 mb-6">This blog post does not exist or is not published.</p>
      <Link
        href="/blogs"
        className="bg-primary-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-primary-700 transition-colors"
      >
        Browse Blogs
      </Link>
    </div>
  );
}
