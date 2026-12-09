import { Schema, model, models } from "mongoose";

const revenueEntrySchema = new Schema({ order: { type: Schema.Types.ObjectId, ref: "Order", required: true, unique: true }, type: { type: String, enum: ["SALE", "REFUND"], required: true }, amount: { type: Number, required: true } }, { timestamps: true });
revenueEntrySchema.index({ createdAt: 1 });
export const RevenueEntry = models.RevenueEntry ?? model("RevenueEntry", revenueEntrySchema);
