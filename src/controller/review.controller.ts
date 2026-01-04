
import type { Request, Response } from "express";
import type { createReviewInput, deleteReviewInput, updateReviewInput } from "../schema/review.schema.js";
import { createReview, deleteReview, findAndUpdateReview, findReview } from "../service/review.service.js";
import { findProduct } from "../service/product.service.js";

export async function createReviewHandler(req: Request<createReviewInput["params"], object, createReviewInput["body"]>, res: Response) {
    const userId = res.locals.user._id;
    const productId = req.params.productId
    const body = req.body;

    const review = await createReview({ ...body, user: userId, product: productId });
    return res.status(201).send(review)
}

export async function updateReviewHandler(req: Request<updateReviewInput["params"], object, updateReviewInput["body"]>, res: Response) {
    const userId = res.locals.user._id;
    const productId = req.params.productId;
    const reviewId = req.params.reviewId;

    const update = req.body;

    const product = await findProduct({ _id: productId });
    const review = await findReview({ _id: reviewId });

    if (!product) return res.status(404).send({ error: "Product not found" });
    if (!review) return res.status(404).send({ error: "Review not found" });

    if (review?.user?.toString() !== userId) {
        return res.status(403).send({ error: "Forbidden : You do not have permission to access this resource" });
    }

    const updatedProduct = await findAndUpdateReview({ _id: reviewId }, update, { new: true });

    return res.status(200).send(updatedProduct);
}

export async function deleteReviewHandler(req: Request<deleteReviewInput["params"]>, res: Response) {
    const userId = res.locals.user._id;
    const productId = req.params.productId;
    const reviewId = req.params.reviewId;

    const product = await findProduct({ _id: productId });
    const review = await findReview({ _id: reviewId });

    if (!product) return res.status(404).send({ error: "Product not found" });
    if (!review) return res.status(404).send({ error: "Review not found" });

    if (review?.user?.toString() !== userId) {
        return res.status(403).send({ error: "Forbidden : You do not have permission to access this resource" });
    }

    await deleteReview({ _id: reviewId, user: userId });

    return res.status(204).send();
}

