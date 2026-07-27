import Link from "next/link";
import Image from "next/image";

interface BlogCardProps {
  title: string;
  slug: string;
  excerpt: string;
  coverImage?: string;
  tags: string[];
  author: {
    name: string;
    username: string;
    image?: string;
  };
  publishedAt?: string;
  readingTime?: number;
}

export default function BlogCard({
  title,
  slug,
  excerpt,
  coverImage,
  tags,
  author,
  publishedAt,
  readingTime,
}: BlogCardProps) {
  return (
    <article className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group">
      {coverImage && (
        <div className="relative h-48 overflow-hidden">
          <Image
            src={coverImage}
            alt={title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}
      <div className="p-5">
        <div className="flex flex-wrap gap-2 mb-3">
          {tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="text-xs font-medium bg-primary-50 text-primary-700 px-2 py-1 rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>

        <Link href={`/blogs/${slug}`}>
          <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">
            {title}
          </h3>
        </Link>

        <p className="text-gray-600 text-sm line-clamp-2 mb-4">{excerpt}</p>

        <div className="flex items-center justify-between pt-4 border-t border-gray-50">
          <Link href={`/profile/${author.username}`} className="flex items-center gap-2">
            {author.image && (
              <Image
                src={author.image}
                alt={author.name}
                width={24}
                height={24}
                className="rounded-full"
              />
            )}
            <span className="text-xs text-gray-600 font-medium">{author.name}</span>
          </Link>
          <div className="flex items-center gap-3 text-xs text-gray-400">
            {publishedAt && (
              <span>{new Date(publishedAt).toLocaleDateString()}</span>
            )}
            {readingTime && <span>{readingTime} min read</span>}
          </div>
        </div>
      </div>
    </article>
  );
}
