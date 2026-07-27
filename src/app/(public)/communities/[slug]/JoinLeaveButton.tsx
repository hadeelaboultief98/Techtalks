"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  communityId: string;
  isMember: boolean;
  isAuthenticated: boolean;
}

export default function JoinLeaveButton({ communityId, isMember, isAuthenticated }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleAction = async () => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    setLoading(true);
    try {
      const method = isMember ? "DELETE" : "POST";
      const res = await fetch(`/api/communities/${communityId}/membership`, { method });
      if (res.ok) {
        router.refresh();
      } else {
        const data = await res.json();
        alert(data.message || "Action failed");
      }
    } catch {
      alert("Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleAction}
      disabled={loading}
      className={`px-6 py-2.5 rounded-lg font-medium transition-colors disabled:opacity-50 ${
        isMember
          ? "border border-red-200 text-red-600 hover:bg-red-50"
          : "bg-primary-600 text-white hover:bg-primary-700"
      }`}
    >
      {loading ? "..." : isMember ? "Leave Community" : "Join Community"}
    </button>
  );
}
