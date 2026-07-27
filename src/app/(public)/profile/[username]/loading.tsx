import { ProfileSkeleton } from "@/components/ui/Skeleton";

export default function ProfileLoading() {
  return (
    <div className="container-page">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl p-8 shadow-sm border">
          <ProfileSkeleton />
        </div>
      </div>
    </div>
  );
}
