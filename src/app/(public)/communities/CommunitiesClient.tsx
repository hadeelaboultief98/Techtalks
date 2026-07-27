"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import CommunityCard from "@/components/ui/CommunityCard";

const categories = ["all", "frontend", "backend", "fullstack", "devops", "mobile", "ai-ml", "design"];

interface CommunityData {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  image: string | null;
  memberCount: number;
  members: string[];
}

export default function CommunitiesClient({ communities }: { communities: CommunityData[] }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const filtered = communities.filter((c) => {
    const matchCategory = filter === "all" || c.category === filter;
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  const handleJoin = async (communityId: string) => {
    if (!session) {
      router.push("/login");
      return;
    }
    setLoadingId(communityId);
    try {
      const res = await fetch(`/api/communities/${communityId}/membership`, { method: "POST" });
      if (res.ok) router.refresh();
      else {
        const data = await res.json();
        alert(data.message || "Failed to join");
      }
    } catch {
      alert("Network error");
    } finally {
      setLoadingId(null);
    }
  };

  const handleLeave = async (communityId: string) => {
    setLoadingId(communityId);
    try {
      const res = await fetch(`/api/communities/${communityId}/membership`, { method: "DELETE" });
      if (res.ok) router.refresh();
      else {
        const data = await res.json();
        alert(data.message || "Failed to leave");
      }
    } catch {
      alert("Network error");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div>
      {/* Filters */}
      <div className="mb-6 space-y-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search communities..."
          className="w-full md:w-96 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
        />
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium capitalize transition-colors ${
                filter === cat
                  ? "bg-primary-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {cat === "ai-ml" ? "AI/ML" : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((community) => {
            const isMember = session?.user?.id
              ? community.members.includes(session.user.id)
              : false;

            return (
              <CommunityCard
                key={community._id}
                name={community.name}
                slug={community.slug}
                description={community.description}
                category={community.category}
                memberCount={community.memberCount}
                isMember={isMember}
                onJoin={() => handleJoin(community._id)}
                onLeave={() => handleLeave(community._id)}
                isLoading={loadingId === community._id}
              />
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-xl">
          <p className="text-gray-500 text-lg">No communities match your criteria.</p>
        </div>
      )}
    </div>
  );
}
