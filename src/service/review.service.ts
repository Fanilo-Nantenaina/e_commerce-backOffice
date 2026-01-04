
import { type FilterQuery, type QueryOptions, type UpdateQuery } from "mongoose";
import type { ReviewDocument, ReviewInput } from "../models/review.model.js";
import ReviewModel from "../models/review.model.js";
import ProductModel from "../models/product.model.js";

export const createReview = async (input: ReviewInput) => {

    try {
        const review = await ReviewModel.create(input);

        const reviews = await ReviewModel.find({ product: input.product });
        const totalReviews = reviews.length;
        const averageRating =
            reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews;

        await ProductModel.findByIdAndUpdate(
            input.product,
            {
                $push: { reviews: review._id },
                averageRating,
                totalReviews,
            }
        );

        return review;
    } catch (error) {
        throw new Error(`${error instanceof Error ? error.message : String(error)}`);
    }
};

export async function findReview(
    query: FilterQuery<ReviewDocument>,
    options: QueryOptions = { lean: true }
) {
    try {
        const review = await ReviewModel.findOne(query, {}, options);
        return review
    } catch (error) {
        throw new Error(`Failed to get review : ${error instanceof Error ? error.message : String(error)}`);
    }
}

export async function findAndUpdateReview(
    query: FilterQuery<ReviewDocument>,
    update: UpdateQuery<ReviewDocument>,
    options: QueryOptions = { new: true }
): Promise<ReviewDocument | null> {
    try {
        const updatedReview = await ReviewModel.findOneAndUpdate(
            query,
            update,
            options
        );

        if (!updatedReview) {
            throw new Error('Review not found');
        }

        const productId = updatedReview.product;

        const reviews = await ReviewModel.find({ product: productId });

        const totalReviews = reviews.length;
        const averageRating = totalReviews === 0 ? 0 : reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews;

        await ProductModel.findByIdAndUpdate(productId, {
            averageRating,
            totalReviews,
        });

        return updatedReview;
    } catch (error) {
        throw new Error(`Failed to update review : ${error instanceof Error ? error.message : String(error)}`
        );
    }
}

export async function deleteReview(
    query: FilterQuery<ReviewDocument>
) {

    const review = await ReviewModel.findOneAndDelete(query);

    const reviews = await ReviewModel.find({ product: review?.product });
    const totalReviews = reviews.length;
    const averageRating = totalReviews
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews
        : 0;

    await ProductModel.findByIdAndUpdate(
        review?.product,
        {
            $pull: { reviews: review?._id },
            averageRating,
            totalReviews,
        },
    );

    return review
}

