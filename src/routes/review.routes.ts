
import { Router } from "express";
import { createReviewHandler, updateReviewHandler } from "../controller/review.controller.js";
import { createReviewSchema, updateReviewSchema } from "../schema/review.schema.js";
import { requireUser } from "../middleware/requires.js";
import validateResource from "../middleware/validateResource.js";

const router = Router({ mergeParams: true });

/**
 * @openapi
 * '/api/products/{productId}/reviews':
 *  post:
 *     tags:
 *     - Reviews
 *     summary: Create a review for a product
 *     parameters:
 *       - name: productId
 *         in: path
 *         description: The ID of the product to review
 *         required: true
 *         schema:
 *           type: string
 *       - name: accessToken
 *         in: cookie
 *         description: Access token cookie for authentication
 *         required: true
 *         schema:
 *           type: string
 *       - name: refreshToken
 *         in: cookie
 *         description: Refresh token cookie for authentication
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *      required: true
 *      content:
 *        application/json:
 *           schema:
 *              $ref: '#/components/schemas/CreateReviewInput'
 *     responses:
 *       200:
 *         description: Success
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Product not found
 *       409:
 *         description: Conflict
 */
router.post("/", [requireUser, validateResource(createReviewSchema)], createReviewHandler);

/**
 * @openapi
 * '/api/products/{productId}/reviews/{reviewId}':
 *  put:
 *     tags:
 *     - Reviews
 *     summary: Update a review for a product
 *     parameters:
 *       - name: productId
 *         in: path
 *         description: The ID of the product
 *         required: true
 *         schema:
 *           type: string
 *       - name: reviewId
 *         in: path
 *         description: The ID of the review to update
 *         required: true
 *         schema:
 *           type: string
 *       - name: accessToken
 *         in: cookie
 *         description: Access token cookie for authentication
 *         required: true
 *         schema:
 *           type: string
 *       - name: refreshToken
 *         in: cookie
 *         description: Refresh token cookie for authentication
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *      required: true
 *      content:
 *        application/json:
 *           schema:
 *              $ref: '#/components/schemas/UpdateReviewInput'
 *     responses:
 *       200:
 *         description: Success
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Product not found
 *       409:
 *         description: Conflict
 */
router.put("/:reviewId", [requireUser, validateResource(updateReviewSchema)], updateReviewHandler);

export default router;

