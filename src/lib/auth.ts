import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import GitHub from "next-auth/providers/github";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";

export const {
  handlers,
  signIn,
  signOut,
  auth,
} = NextAuth({
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    }),
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID!,
      clientSecret: process.env.AUTH_GITHUB_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (!user.email) return false;

      await connectDB();

      const existingUser = await User.findOne({ email: user.email });

      if (existingUser) {
        // Add provider ID if not already stored
        const providerId = `${account?.provider}:${account?.providerAccountId}`;
        if (!existingUser.providerIds.includes(providerId)) {
          existingUser.providerIds.push(providerId);
          await existingUser.save();
        }
      } else {
        // Create new user
        const username = user.email.split("@")[0].toLowerCase().replace(/[^a-z0-9]/g, "");
        await User.create({
          name: user.name || "Developer",
          username: username + Math.floor(Math.random() * 1000),
          email: user.email,
          image: user.image,
          providerIds: [`${account?.provider}:${account?.providerAccountId}`],
        });
      }

      return true;
    },
    async session({ session }) {
      if (session.user?.email) {
        await connectDB();
        const dbUser = await User.findOne({ email: session.user.email });
        if (dbUser) {
          session.user.id = dbUser._id.toString();
          (session.user as any).username = dbUser.username;
        }
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
});
