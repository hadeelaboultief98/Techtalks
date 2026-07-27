import mongoose, { Schema, Document } from "mongoose";

export interface IUserDocument extends Document {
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
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUserDocument>(
  {
    name: { type: String, required: true, trim: true },
    username: { type: String, required: true, unique: true, trim: true, lowercase: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    image: { type: String },
    headline: { type: String, trim: true, maxlength: 100 },
    bio: { type: String, trim: true, maxlength: 500 },
    skills: [{ type: String, trim: true }],
    githubUrl: { type: String, trim: true },
    linkedinUrl: { type: String, trim: true },
    providerIds: [{ type: String }],
  },
  { timestamps: true }
);



export default mongoose.models.User || mongoose.model<IUserDocument>("User", UserSchema);
