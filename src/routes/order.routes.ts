
import { Router } from "express";
import { createOrderHandler, getOrderHandler, getUserOrdersHandler, updateOrderStatusHandler } from "../controller/order.controller.js";
import { createOrderSchema, updateOrderStatusSchema } from "../schema/order.schema.js";
import { requireUser } from "../middleware/requires.js";
import validateResource from "../middleware/validateResource.js";

const router = Router();

/**
 * @openapi
 * '/api/orders':
 *  post:
 *     tags:
 *     - Orders
 *     summary: Create an order
 *     parameters:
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
 *              $ref: '#/components/schemas/CreateOrderInput'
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
router.post("/", [requireUser, validateResource(createOrderSchema)], createOrderHandler);

/**
 * @openapi
 * '/api/orders/{orderId}':
 *  get:
 *     tags:
 *     - Orders
 *     summary: Get an order
 *     parameters:
 *       - name: orderId
 *         in: path
 *         description: The ID of the order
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
 *     responses:
 *       200:
 *         description: Success
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Order not found
 *       409:
 *         description: Conflict
 */
router.get("/:orderId", requireUser, getOrderHandler);

/**
 * @openapi
 * '/api/orders':
 *  get:
 *     tags:
 *     - Orders
 *     summary: Get user orders
 *     parameters:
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
 *     responses:
 *       200:
 *         description: Success
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Order not found
 *       409:
 *         description: Conflict
 */
router.get("/", requireUser, getUserOrdersHandler);

/**
 * @openapi
 * '/api/orders/{orderId}/status':
 *  put:
 *     tags:
 *     - Orders
 *     summary: Update order status
 *     parameters:
 *       - name: orderId
 *         in: path
 *         description: The ID of the order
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
 *              $ref: '#/components/schemas/UpdateOrderStatusInput'
 *     responses:
 *       200:
 *         description: Success
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Order not found
 *       409:
 *         description: Conflict
 */
router.put("/:orderId/status", [requireUser, validateResource(updateOrderStatusSchema)], updateOrderStatusHandler);

export default router;

