import { Schema, model, models } from "mongoose";

const reviewSchema = new Schema({ product: { type: Schema.Types.ObjectId, ref: "Product", required: true }, user: { type: Schema.Types.ObjectId, ref: "User", required: true }, rating: { type: Number, min: 1, max: 5, required: true }, comment: { type: String, required: true, trim: true } }, { timestamps: true });
reviewSchema.index({ product: 1, user: 1 }, { unique: true });
export const Review = models.Review ?? model("Review", reviewSchema);
