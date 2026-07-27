"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeleteBlogButton({ blogId }: { blogId: string }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this blog?")) return;

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/blogs/${blogId}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/blogs");
        router.refresh();
      } else {
        alert("Failed to delete blog");
      }
    } catch {
      alert("Network error");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="px-4 py-2 bg-red-50 text-red-700 rounded-lg text-sm font-medium hover:bg-red-100 transition disabled:opacity-50"
    >
      {isDeleting ? "Deleting..." : "Delete Blog"}
    </button>
  );
}
