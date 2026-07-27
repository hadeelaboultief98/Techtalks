"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { profileUpdateSchema, type ProfileUpdateFormData } from "@/lib/validations/profile";

interface ProfileFormProps {
  initialData: ProfileUpdateFormData;
}

export default function ProfileForm({ initialData }: ProfileFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState<ProfileUpdateFormData>(initialData);
  const [skillInput, setSkillInput] = useState("");
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: [] }));
  };

  const addSkill = () => {
    const skill = skillInput.trim();
    if (skill && !(formData.skills || []).includes(skill) && (formData.skills || []).length < 10) {
      setFormData((prev) => ({ ...prev, skills: [...(prev.skills || []), skill] }));
      setSkillInput("");
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      skills: (prev.skills || []).filter((s) => s !== skillToRemove),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setIsSubmitting(true);

    const validation = profileUpdateSchema.safeParse(formData);
    if (!validation.success) {
      const fieldErrors: Record<string, string[]> = {};
      validation.error.issues.forEach((issue) => {
        const path = issue.path.join(".");
        if (!fieldErrors[path]) fieldErrors[path] = [];
        fieldErrors[path].push(issue.message);
      });
      setErrors(fieldErrors);
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        setToast({ message: data.message || "Failed to update profile", type: "error" });
        return;
      }

      setToast({ message: "Profile updated successfully!", type: "success" });
      setTimeout(() => {
        router.push(`/profile/${formData.username}`);
        router.refresh();
      }, 1000);
    } catch {
      setToast({ message: "Network error. Please try again.", type: "error" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl mx-auto">
      {toast && (
        <div className={`p-4 rounded-lg ${toast.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
          {toast.message}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
          <input type="text" id="name" name="name" value={formData.name} onChange={handleChange}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
          {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name[0]}</p>}
        </div>
        <div>
          <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">Username *</label>
          <input type="text" id="username" name="username" value={formData.username} onChange={handleChange}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
          {errors.username && <p className="mt-1 text-sm text-red-600">{errors.username[0]}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="headline" className="block text-sm font-medium text-gray-700 mb-1">Headline</label>
        <input type="text" id="headline" name="headline" value={formData.headline || ""} onChange={handleChange}
          placeholder="Full Stack Developer" className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
        {errors.headline && <p className="mt-1 text-sm text-red-600">{errors.headline[0]}</p>}
      </div>

      <div>
        <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
        <textarea id="bio" name="bio" value={formData.bio || ""} onChange={handleChange} rows={4}
          placeholder="Tell us about yourself" className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none" />
        {errors.bio && <p className="mt-1 text-sm text-red-600">{errors.bio[0]}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Skills</label>
        <div className="flex flex-wrap gap-2 mb-2">
          {(formData.skills || []).map((skill) => (
            <span key={skill} className="inline-flex items-center gap-1 bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-sm">
              {skill}
              <button type="button" onClick={() => removeSkill(skill)} className="hover:text-red-600">&times;</button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input type="text" value={skillInput} onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
            placeholder="Add a skill" className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
          <button type="button" onClick={addSkill} className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">Add</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="githubUrl" className="block text-sm font-medium text-gray-700 mb-1">GitHub URL</label>
          <input type="url" id="githubUrl" name="githubUrl" value={formData.githubUrl || ""} onChange={handleChange}
            placeholder="https://github.com/username" className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
          {errors.githubUrl && <p className="mt-1 text-sm text-red-600">{errors.githubUrl[0]}</p>}
        </div>
        <div>
          <label htmlFor="linkedinUrl" className="block text-sm font-medium text-gray-700 mb-1">LinkedIn URL</label>
          <input type="url" id="linkedinUrl" name="linkedinUrl" value={formData.linkedinUrl || ""} onChange={handleChange}
            placeholder="https://linkedin.com/in/username" className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
          {errors.linkedinUrl && <p className="mt-1 text-sm text-red-600">{errors.linkedinUrl[0]}</p>}
        </div>
      </div>

      <button type="submit" disabled={isSubmitting}
        className="w-full bg-primary-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-primary-700 transition-colors disabled:opacity-50">
        {isSubmitting ? "Saving..." : "Update Profile"}
      </button>
    </form>
  );
}
