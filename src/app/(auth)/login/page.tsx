import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import LoginForm from "@/components/forms/LoginForm";

export const metadata = {
  title: "Login - TechTalks",
  description: "Sign in to TechTalks with Google or GitHub.",
};

export default async function LoginPage() {
  const session = await auth();

  if (session) {
    redirect("/");
  }

  return (
    <div className="container-page flex items-center justify-center min-h-[60vh]">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl shadow-sm border p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Welcome to TechTalks</h1>
            <p className="text-gray-600">Sign in to publish blogs, join communities, and connect with developers.</p>
          </div>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
