
import { model, Document, Types, Schema } from "mongoose";
import { customAlphabet } from "nanoid";
import type { UserDocument } from "./user.model.js";

const nanoid = customAlphabet("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", 10);

interface ProductInput {
    user: UserDocument["_id"]
    title: string
    description: string
    price: number
    images?: string[]
    stockQuantity: number
    category: string
}

interface ProductDocument extends ProductInput, Document {
    createdAt: Date
    updatedAt: Date
    reviews: Types.ObjectId[]
    averageRating: number
    totalReviews: number
    totalSales: number
}

const productSchema = new Schema(
    {
        productId: {
            type: String,
            required: true,
            unique: true,
            default: () => `product_${nanoid()}`
        },
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        title: {
            type: String,
            required: true
        },
        description: {
            type: String,
            required: true
        },
        category: {
            type: String,
            required: true
        },
        price: {
            type: Number,
            required: true
        },
        images: {
            type: [String],
            required: true,
            default: []
        },
        stockQuantity: {
            type: Number,
            required: true,
            min: [0, "Stock quantity must be greater than or equal to 0"],
            default: 0
        },
        reviews: [
            {
                type: Schema.Types.ObjectId,
                ref: "Review"
            }
        ],
        averageRating: {
            type: Number,
            default: 0,
            min: 0,
            max: 5
        },
        totalReviews: {
            type: Number,
            default: 0
        },
        totalSales: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

const ProductModel = model<ProductDocument>("Product", productSchema);

export type { ProductInput, ProductDocument }
export default ProductModel

