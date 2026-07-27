import Link from "next/link";

interface CommunityCardProps {
  name: string;
  slug: string;
  description: string;
  category: string;
  memberCount: number;
  image?: string;
  isMember?: boolean;
  onJoin?: () => void;
  onLeave?: () => void;
  isLoading?: boolean;
}

const categoryColors: Record<string, string> = {
  frontend: "bg-blue-100 text-blue-700",
  backend: "bg-green-100 text-green-700",
  fullstack: "bg-purple-100 text-purple-700",
  devops: "bg-orange-100 text-orange-700",
  mobile: "bg-pink-100 text-pink-700",
  "ai-ml": "bg-yellow-100 text-yellow-700",
  design: "bg-indigo-100 text-indigo-700",
  other: "bg-gray-100 text-gray-700",
};

export default function CommunityCard({
  name,
  slug,
  description,
  category,
  memberCount,
  isMember,
  onJoin,
  onLeave,
  isLoading,
}: CommunityCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <span
          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${categoryColors[category] || categoryColors.other}`}
        >
          {category}
        </span>
        <span className="text-xs text-gray-500">{memberCount} members</span>
      </div>

      <Link href={`/communities/${slug}`}>
        <h3 className="text-lg font-semibold text-gray-900 mb-2 hover:text-primary-600 transition-colors">
          {name}
        </h3>
      </Link>

      <p className="text-gray-600 text-sm line-clamp-2 mb-4">{description}</p>

      <div className="flex items-center gap-2">
        {isMember ? (
          <button
            onClick={onLeave}
            disabled={isLoading}
            className="w-full text-center py-2 px-4 rounded-lg border border-red-200 text-red-600 text-sm font-medium hover:bg-red-50 transition-colors disabled:opacity-50"
          >
            {isLoading ? "Leaving..." : "Leave"}
          </button>
        ) : (
          <button
            onClick={onJoin}
            disabled={isLoading}
            className="w-full text-center py-2 px-4 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition-colors disabled:opacity-50"
          >
            {isLoading ? "Joining..." : "Join Community"}
          </button>
        )}
      </div>
    </div>
  );
}
