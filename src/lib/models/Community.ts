import mongoose, { Schema, Document } from "mongoose";

export interface ICommunityDocument extends Document {
  name: string;
  slug: string;
  description: string;
  category: string;
  image?: string;
  createdBy: mongoose.Types.ObjectId;
  members: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const CommunitySchema = new Schema<ICommunityDocument>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    description: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ["frontend", "backend", "fullstack", "devops", "mobile", "ai-ml", "design", "other"],
    },
    image: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    members: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);


CommunitySchema.index({ category: 1 });

CommunitySchema.virtual("memberCount").get(function () {
  return this.members?.length || 0;
});

CommunitySchema.set("toJSON", { virtuals: true });
CommunitySchema.set("toObject", { virtuals: true });

export default mongoose.models.Community || mongoose.model<ICommunityDocument>("Community", CommunitySchema);
