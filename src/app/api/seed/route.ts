import { NextResponse } from "next/server";
import mongoose from "mongoose";

import User from "@/lib/models/User";
import Blog from "@/lib/models/Blog";
import Community from "@/lib/models/Community";
import Membership from "@/lib/models/Membership";
import { connectDB } from "@/lib/db";

export async function GET() {
  try {
    await connectDB();

    // Clear existing data
    await Membership.deleteMany({});
    await Community.deleteMany({});
    await Blog.deleteMany({});
    await User.deleteMany({});

    console.log("Database cleared");

    // ==========================
    // USERS
    // ==========================

    const users = await User.insertMany([
      {
        name: "Sarah Johnson",
        username: "sarahdev",
        email: "sarah@example.com",
        image:
          "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300",
        headline: "Full Stack Developer",
        bio: "Passionate about React, Next.js and MongoDB.",
        skills: [
          "React",
          "Next.js",
          "TypeScript",
          "MongoDB",
          "Node.js",
        ],
        githubUrl: "https://github.com/sarahdev",
        linkedinUrl: "https://linkedin.com/in/sarahdev",
        providerIds: [],
      },
      {
        name: "Alex Chen",
        username: "alexchen",
        email: "alex@example.com",
        image:
          "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300",
        headline: "Backend Engineer",
        bio: "Building scalable APIs with Node.js and Express.",
        skills: [
          "Node.js",
          "Express",
          "MongoDB",
          "Docker",
        ],
        githubUrl: "https://github.com/alexchen",
        linkedinUrl: "https://linkedin.com/in/alexchen",
        providerIds: [],
      },
      {
        name: "Maya Patel",
        username: "mayapatel",
        email: "maya@example.com",
        image:
          "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=300",
        headline: "DevOps Engineer",
        bio: "Cloud infrastructure and CI/CD specialist.",
        skills: [
          "AWS",
          "Docker",
          "Terraform",
          "Linux",
        ],
        githubUrl: "https://github.com/mayapatel",
        linkedinUrl: "https://linkedin.com/in/mayapatel",
        providerIds: [],
      },
    ]);

    console.log(`${users.length} users created`);

    // ==========================
    // PART 2 STARTS HERE
    // ==========================
    // ==========================
    // COMMUNITIES
    // ==========================

    const communities = await Community.insertMany([
      {
        name: "React & Next.js",
        slug: "react-nextjs",
        description:
          "Community for developers building modern web applications with React and Next.js.",
        category: "frontend",
        createdBy: users[0]._id,
        members: [users[0]._id, users[1]._id, users[2]._id],
      },
      {
        name: "Backend Builders",
        slug: "backend-builders",
        description:
          "Discuss Node.js, APIs, databases, authentication, and backend architecture.",
        category: "backend",
        createdBy: users[1]._id,
        members: [users[1]._id, users[0]._id],
      },
      {
        name: "DevOps & Cloud",
        slug: "devops-cloud",
        description:
          "Everything related to Docker, CI/CD, Kubernetes, and cloud platforms.",
        category: "devops",
        createdBy: users[2]._id,
        members: [users[2]._id, users[1]._id],
      },
      {
        name: "AI & Machine Learning",
        slug: "ai-machine-learning",
        description:
          "Explore AI, machine learning, LLMs, and data science technologies.",
        category: "ai-ml",
        createdBy: users[0]._id,
        members: [users[0]._id, users[2]._id],
      },
    ]);

    console.log(`${communities.length} communities created`);

    // ==========================
    // MEMBERSHIPS
    // ==========================

    const memberships = [];

    for (const community of communities) {
      for (const memberId of community.members) {
        memberships.push({
          user: memberId,
          community: community._id,
          role:
            memberId.toString() === community.createdBy.toString()
              ? "admin"
              : "member",
        });
      }
    }

    await Membership.insertMany(memberships);

    console.log(`${memberships.length} memberships created`);

    // ==========================
    // BLOG POSTS
    // PART 3 STARTS HERE
    // ==========================
    const blogs = await Blog.insertMany([
      {
        title: "Getting Started with Next.js App Router",
        slug: "getting-started-nextjs-app-router",
        excerpt:
          "Learn the fundamentals of the Next.js App Router and build scalable web applications.",
        content: `
The App Router is the latest routing system introduced in Next.js.

It provides nested layouts, server components, loading states, and error handling while improving application performance and maintainability.

Developers can organize projects more efficiently and benefit from server-side rendering by default.
        `,
        coverImage:
          "https://images.unsplash.com/photo-1516321318423-f06f85e504b3",
        tags: ["nextjs", "react", "webdev"],
        author: users[0]._id,
        status: "published",
        publishedAt: new Date(),
      },

      {
        title: "Building REST APIs with Node.js",
        slug: "building-rest-apis-nodejs",
        excerpt:
          "A practical guide to creating secure and scalable REST APIs.",
        content: `
REST APIs allow applications to communicate efficiently.

Using Express.js together with MongoDB provides a powerful backend solution for modern web applications.

Authentication, validation, and proper error handling are essential when building production-ready APIs.
        `,
        coverImage:
          "https://images.unsplash.com/photo-1555949963-aa79dcee981c",
        tags: ["nodejs", "api", "backend"],
        author: users[1]._id,
        status: "published",
        publishedAt: new Date(),
      },

      {
        title: "Mastering MongoDB",
        slug: "mastering-mongodb",
        excerpt:
          "Learn how MongoDB stores and retrieves data efficiently.",
        content: `
MongoDB is a NoSQL document database that stores information as BSON documents.

Collections replace traditional SQL tables while documents replace rows.

Its flexible schema makes it suitable for rapidly evolving applications.
        `,
        coverImage:
          "https://images.unsplash.com/photo-1544383835-bda2bc66a55d",
        tags: ["mongodb", "database"],
        author: users[1]._id,
        status: "published",
        publishedAt: new Date(),
      },

      {
        title: "Authentication with Auth.js",
        slug: "authentication-authjs",
        excerpt:
          "Implement secure authentication using Auth.js in Next.js.",
        content: `
Auth.js simplifies authentication in Next.js applications.

Developers can easily integrate OAuth providers such as Google and GitHub while maintaining secure user sessions.
        `,
        coverImage:
          "https://images.unsplash.com/photo-1556155092-490a1ba16284",
        tags: ["nextjs", "auth", "security"],
        author: users[0]._id,
        status: "published",
        publishedAt: new Date(),
      },

      {
        title: "Why TypeScript Improves Development",
        slug: "why-typescript-improves-development",
        excerpt:
          "Discover why TypeScript has become the preferred language for large React projects.",
        content: `
TypeScript adds static typing to JavaScript.

It catches errors during development, improves IDE support, and makes large projects easier to maintain.
        `,
        coverImage:
          "https://images.unsplash.com/photo-1515879218367-8466d910aaa4",
        tags: ["typescript", "javascript"],
        author: users[2]._id,
        status: "published",
        publishedAt: new Date(),
      },
    ]);

    console.log(`${blogs.length} blog posts created`);

    // ==========================
    // PART 4 STARTS HERE
    // ==========================
    return NextResponse.json({
      success: true,
      message: "Database seeded successfully!",
      users: users.length,
      communities: communities.length,
      memberships: memberships.length,
      blogs: blogs.length,
    });
  } catch (error) {
    console.error("Seed error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      {
        status: 500,
      }
    );
  }
}