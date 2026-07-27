import mongoose, { Schema, Document } from "mongoose";

export interface IMembershipDocument extends Document {
  user: mongoose.Types.ObjectId;
  community: mongoose.Types.ObjectId;
  role: "member" | "admin";
  joinedAt: Date;
}

const MembershipSchema = new Schema<IMembershipDocument>({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  community: { type: Schema.Types.ObjectId, ref: "Community", required: true },
  role: { type: String, enum: ["member", "admin"], default: "member" },
  joinedAt: { type: Date, default: Date.now },
});

// Compound unique index to prevent duplicate memberships
MembershipSchema.index({ user: 1, community: 1 }, { unique: true });

export default mongoose.models.Membership || mongoose.model<IMembershipDocument>("Membership", MembershipSchema);
