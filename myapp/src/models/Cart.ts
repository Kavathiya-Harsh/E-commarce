import { Schema, model, models } from "mongoose";

const cartSchema = new Schema({ user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true }, items: [{ product: { type: Schema.Types.ObjectId, ref: "Product", required: true }, variant: String, quantity: { type: Number, min: 1, required: true } }] }, { timestamps: true });
export const Cart = models.Cart ?? model("Cart", cartSchema);
