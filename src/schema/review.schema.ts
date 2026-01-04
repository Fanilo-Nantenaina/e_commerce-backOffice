
import { number, object, optional, string, type TypeOf } from "zod";

const payload = {
    body: object({
        rating: number()
            .min(0, { message: "Rating is required" })
            .max(5, { message: "Rating must be between below 5" }),
        comment: string()
            .min(1, { message: "Comment is required" })
            .max(200, { message: "Comment must be at most 200 characters long" }),
    })
}

const params = {
    params: object({
        reviewId: optional(
            string()
                .min(1, { message: "Review ID is required" })),
        productId: optional(string()
            .min(1, { message: "Product ID is required" })),
    })
}

export const createReviewSchema = object({
    ...payload,
    ...params
})

export const updateReviewSchema = object({
    ...payload,
    ...params
})

export const deleteReviewSchema = object({
    ...params,
})

export type createReviewInput = TypeOf<typeof createReviewSchema>
export type updateReviewInput = TypeOf<typeof updateReviewSchema>
export type deleteReviewInput = TypeOf<typeof deleteReviewSchema>

