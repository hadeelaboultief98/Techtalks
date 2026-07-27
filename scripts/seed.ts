import mongoose from "mongoose";

import User from "../src/lib/models/User";
import Blog from "../src/lib/models/Blog";
import Community from "../src/lib/models/Community";
import Membership from "../src/lib/models/Membership";

const MONGODB_URI = process.env.MONGODB_URI || "";

async function connectDB() {
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is missing in .env.local");
  }

  await mongoose.connect(MONGODB_URI);
  console.log("✅ Connected to MongoDB");
}

async function clearDatabase() {
  await Membership.deleteMany({});
  await Community.deleteMany({});
  await Blog.deleteMany({});
  await User.deleteMany({});

  console.log("🗑️ Database cleared");
}

async function seed() {
  try {
    await connectDB();
    await clearDatabase();

    // ==========================
    // USERS
    // ==========================

    const users = await User.insertMany([
      {
        name: "Sarah Johnson",
        username: "sarahdev",
        email: "sarah@example.com",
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
      },

      {
        name: "Alex Chen",
        username: "alexchen",
        email: "alex@example.com",
        headline: "Backend Engineer",
        bio: "Building scalable APIs using Node.js.",
        skills: [
          "Node.js",
          "Express",
          "MongoDB",
          "Docker",
        ],
        githubUrl: "https://github.com/alexchen",
        linkedinUrl: "https://linkedin.com/in/alexchen",
      },

      {
        name: "Maya Patel",
        username: "mayapatel",
        email: "maya@example.com",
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
      },
    ]);

    console.log(`✅ ${users.length} users created`);

    // ==========================
    // PART 2 CONTINUES HERE
    // ==========================
    // ==========================
    // COMMUNITIES
    // ==========================

    const communities = await Community.insertMany([
      {
        name: "React Developers",
        slug: "react-developers",
        description:
          "Community for developers building modern React applications.",
        category: "Frontend",
        createdBy: users[0]._id,
        members: [users[0]._id, users[1]._id],
      },

      {
        name: "Backend Engineers",
        slug: "backend-engineers",
        description:
          "Everything related to APIs, databases and server-side development.",
        category: "Backend",
        createdBy: users[1]._id,
        members: [users[1]._id, users[2]._id],
      },

      {
        name: "Cloud & DevOps",
        slug: "cloud-devops",
        description:
          "Cloud computing, Docker, Kubernetes and DevOps practices.",
        category: "DevOps",
        createdBy: users[2]._id,
        members: [users[2]._id, users[0]._id],
      },
    ]);

    console.log(`✅ ${communities.length} communities created`);

    // ==========================
    // MEMBERSHIPS
    // ==========================

    const memberships = [];

    for (const community of communities) {
      for (const member of community.members) {
        memberships.push({
          user: member,
          community: community._id,
          role:
            member.toString() === community.createdBy.toString()
              ? "admin"
              : "member",
        });
      }
    }

    await Membership.insertMany(memberships);

    console.log(`✅ ${memberships.length} memberships created`);

    // ==========================
    // BLOGS
    // ==========================

    const blogs = await Blog.insertMany([
      {
        title: "Getting Started with Next.js",
        slug: "getting-started-nextjs",
        excerpt: "Learn the fundamentals of building applications with Next.js.",
        content:
          "Next.js is a React framework that simplifies routing, rendering, and performance optimization. It is widely used for building production-ready web applications.",
        tags: ["nextjs", "react"],
        author: users[0]._id,
        status: "published",
        publishedAt: new Date(),
      },

      {
        title: "Introduction to MongoDB",
        slug: "introduction-mongodb",
        excerpt: "Understanding collections and documents in MongoDB.",
        content:
          "MongoDB stores data in flexible documents instead of tables and rows. This makes it ideal for modern web applications.",
        tags: ["mongodb", "database"],
        author: users[1]._id,
        status: "published",
        publishedAt: new Date(),
      },

      {
        title: "Docker Basics",
        slug: "docker-basics",
        excerpt: "Getting started with Docker containers.",
        content:
          "Docker allows developers to package applications with their dependencies into portable containers.",
        tags: ["docker", "devops"],
        author: users[2]._id,
        status: "published",
        publishedAt: new Date(),
      },
      {
        title: "Understanding React Hooks",
        slug: "understanding-react-hooks",
        excerpt: "Learn how React Hooks simplify state management.",
        content:
          "Hooks such as useState and useEffect make React components more powerful and easier to maintain.",
        tags: ["react", "hooks"],
        author: users[0]._id,
        status: "published",
        publishedAt: new Date(),
      },

      {
        title: "Building REST APIs with Express",
        slug: "building-rest-apis",
        excerpt: "A beginner's guide to creating RESTful APIs.",
        content:
          "Express is a lightweight Node.js framework that simplifies creating scalable APIs and backend services.",
        tags: ["nodejs", "express"],
        author: users[1]._id,
        status: "published",
        publishedAt: new Date(),
      },

      {
        title: "Deploying Applications with Vercel",
        slug: "deploying-with-vercel",
        excerpt: "Deploy Next.js applications in minutes.",
        content:
          "Vercel provides seamless deployment, automatic builds, and global edge delivery for Next.js projects.",
        tags: ["vercel", "nextjs"],
        author: users[0]._id,
        status: "published",
        publishedAt: new Date(),
      },

      {
        title: "Introduction to TypeScript",
        slug: "introduction-typescript",
        excerpt: "Why TypeScript is becoming the standard for modern JavaScript.",
        content:
          "TypeScript adds static typing to JavaScript, helping developers catch errors earlier and write more maintainable code.",
        tags: ["typescript", "javascript"],
        author: users[1]._id,
        status: "published",
        publishedAt: new Date(),
      },

      {
        title: "CSS Tips for Responsive Design",
        slug: "responsive-css",
        excerpt: "Best practices for responsive web design.",
        content:
          "Responsive layouts ensure that websites adapt smoothly to different screen sizes and devices.",
        tags: ["css", "responsive"],
        author: users[2]._id,
        status: "published",
        publishedAt: new Date(),
      },

      {
        title: "Introduction to Git and GitHub",
        slug: "git-github-introduction",
        excerpt: "Version control fundamentals every developer should know.",
        content:
          "Git tracks changes to your code while GitHub allows teams to collaborate efficiently on software projects.",
        tags: ["git", "github"],
        author: users[0]._id,
        status: "published",
        publishedAt: new Date(),
      },

      {
        title: "Cloud Computing Fundamentals",
        slug: "cloud-computing-fundamentals",
        excerpt: "Understanding modern cloud platforms.",
        content:
          "Cloud computing provides scalable infrastructure, storage, and computing resources over the internet.",
        tags: ["cloud", "aws"],
        author: users[2]._id,
        status: "published",
        publishedAt: new Date(),
      },
    ]);

    console.log(`✅ ${blogs.length} blog posts created`);

    // ==========================
    // PART 4 CONTINUES HERE
    // ==========================
    console.log("\n=================================");
    console.log("🎉 Database seeded successfully!");
    console.log("=================================");

    console.log(`Users: ${users.length}`);
    console.log(`Communities: ${communities.length}`);
    console.log(`Memberships: ${memberships.length}`);
    console.log(`Blog Posts: ${blogs.length}`);

    await mongoose.disconnect();

    console.log("✅ MongoDB connection closed.");

    process.exit(0);
  } catch (error) {
    console.error("\n❌ Seed failed:");
    console.error(error);

    await mongoose.disconnect();

    process.exit(1);
  }
}

seed();