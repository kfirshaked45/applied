import { Schema, model } from "mongoose";

export const SOURCE_KINDS = ["cv", "github", "note"] as const;

const skillSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: { type: String, required: true, trim: true },
    key: { type: String, required: true, trim: true },
    sources: [
      {
        kind: { type: String, enum: SOURCE_KINDS, required: true },
        text: { type: String, required: true },
      },
    ],
    hidden: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// One user can't have the same skill twice.
skillSchema.index({ userId: 1, key: 1 }, { unique: true });

export const Skill = model("Skill", skillSchema);

export function skillKey(name: string): string {
  return name
    .toLowerCase()
    .replace(
      /[\s.-]/g,
      "",
    ); /* lowercase, then remove spaces, dots and dashes */
}
