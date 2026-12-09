import { Schema, model, models } from "mongoose";

const variantSchema = new Schema({ name: String, value: String, stock: { type: Number, min: 0, default: 0 } }, { _id: false });
const productSchema = new Schema({ name: { type: String, required: true, trim: true }, description: { type: String, required: true }, price: { type: Number, required: true, min: 0 }, stock: { type: Number, required: true, min: 0 }, category: { type: String, required: true, index: true }, subCategory: { type: String, required: true }, brand: { type: String, required: true }, images: { type: [String], required: true }, variants: [variantSchema], rating: { type: Number, default: 0, min: 0, max: 5 }, numReviews: { type: Number, default: 0, min: 0 }, isActive: { type: Boolean, default: true } }, { timestamps: true });
productSchema.index({ name: "text", brand: "text", category: "text" });
export const Product = models.Product ?? model("Product", productSchema);
