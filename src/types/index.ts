export interface IUser {
  _id: string;
  name: string;
  username: string;
  email: string;
  image?: string;
  headline?: string;
  bio?: string;
  skills: string[];
  githubUrl?: string;
  linkedinUrl?: string;
  providerIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface IBlog {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  tags: string[];
  author: IUser | string;
  status: "draft" | "published";
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ICommunity {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  image?: string;
  createdBy: IUser | string;
  members: string[];
  memberCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface IMembership {
  _id: string;
  user: string;
  community: string;
  role: "member" | "admin";
  joinedAt: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string[]>;
}
