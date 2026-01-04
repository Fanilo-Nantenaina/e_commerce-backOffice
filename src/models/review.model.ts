
import { model, Schema } from "mongoose";
import type { UserDocument } from "./user.model.js";
import type { ProductDocument } from "./product.model.js";
import type { Document } from "mongoose";

interface ReviewInput {
    user: UserDocument["_id"];
    product: ProductDocument["_id"];
    rating: number;
    comment?: string;
}

interface ReviewDocument extends ReviewInput, Document {
    createdAt: Date;
    updatedAt: Date;
}

const reviewSchema = new Schema(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        product: {
            type: Schema.Types.ObjectId,
            ref: "Product",
            required: true,
        },
        rating: {
            type: Number,
            required: true,
            min: [1, "La note doit Ãªtre au moins 1"],
            max: [5, "La note ne peut pas dÃ©passer 5"],
        },
        comment: {
            type: String,
            trim: true,
            maxlength: [500, "Le commentaire ne peut pas dÃ©passer 500 caractÃ¨res"],
        },
    },
    {
        timestamps: true,
    }
);

const ReviewModel = model<ReviewDocument>("Review", reviewSchema);

export type { ReviewInput, ReviewDocument }
export default ReviewModel;

