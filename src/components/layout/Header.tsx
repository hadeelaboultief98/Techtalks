"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import Image from "next/image";

export default function Header() {
  const { data: session, status } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold text-primary-600">TechTalks</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/blogs"
              className="text-gray-600 hover:text-primary-600 font-medium transition-colors"
            >
              Blogs
            </Link>
            <Link
              href="/communities"
              className="text-gray-600 hover:text-primary-600 font-medium transition-colors"
            >
              Communities
            </Link>

            {status === "authenticated" && session?.user ? (
              <div className="flex items-center gap-4">
                <Link
                  href="/blogs/new"
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium"
                >
                  Write Blog
                </Link>
                <Link
                  href={`/profile/${(session.user as any).username || "me"}`}
                  className="flex items-center gap-2"
                >
                  {session.user.image && (
                    <Image
                      src={session.user.image}
                      alt={session.user.name || "Profile"}
                      width={32}
                      height={32}
                      className="rounded-full"
                    />
                  )}
                  <span className="text-sm font-medium text-gray-700">
                    {session.user.name}
                  </span>
                </Link>
                <button
                  onClick={() => signOut()}
                  className="text-gray-500 hover:text-red-600 text-sm font-medium transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium"
              >
                Login
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-gray-600 hover:text-primary-600"
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100">
            <div className="flex flex-col gap-3">
              <Link href="/blogs" className="text-gray-600 hover:text-primary-600 font-medium py-2">
                Blogs
              </Link>
              <Link href="/communities" className="text-gray-600 hover:text-primary-600 font-medium py-2">
                Communities
              </Link>
              {status === "authenticated" && session?.user ? (
                <>
                  <Link href="/blogs/new" className="text-primary-600 font-medium py-2">
                    Write Blog
                  </Link>
                  <Link href={`/profile/${(session.user as any).username || "me"}`} className="text-gray-600 font-medium py-2">
                    Profile
                  </Link>
                  <button
                    onClick={() => signOut()}
                    className="text-left text-red-600 font-medium py-2"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link href="/login" className="text-primary-600 font-medium py-2">
                  Login
                </Link>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
