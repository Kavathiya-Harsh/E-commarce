import { Schema, model, models } from "mongoose";

const userSchema = new Schema({ name: { type: String, required: true, trim: true }, email: { type: String, required: true, unique: true, lowercase: true, trim: true }, password: { type: String, select: false }, image: String, role: { type: String, enum: ["USER", "ADMIN"], default: "USER" } }, { timestamps: true });
export const User = models.User ?? model("User", userSchema);
