
import { Router } from "express";
import { createUserHandler, deleteUserHandler, getAllUsersHandler, getCurrentUser } from "../controller/user.controller.js";
import { createUserSchema, deleteUserSchema, getAllUsersSchema } from "../schema/user.schema.js";
import { requireUser } from "../middleware/requires.js";
import validateResource from "../middleware/validateResource.js";

const router = Router();

/**
 * @openapi
 * '/api/users':
 *  post:
 *     tags:
 *     - Users
 *     summary: Register a user
 *     requestBody:
 *      required: true
 *      content:
 *        application/json:
 *           schema:
 *              $ref: '#/components/schemas/CreateUserInput'
 *     responses:
 *       200:
 *         description: Success
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Product not found
 *       409:
 *         description: Conflict
 */
router.post("/", validateResource(createUserSchema), createUserHandler);

/**
 * @openapi
 * '/api/me':
 *  get:
 *     tags:
 *     - Users
 *     summary: Get current user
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
 *         description: Product not found
 *       409:
 *         description: Conflict
 */
router.get("/me", requireUser, getCurrentUser);

/**
 * @openapi
 * '/api/users':
 *  get:
 *     tags:
 *     - Users
 *     summary: Get all users (Admin only)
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
 *       - name: page
 *         in: query
 *         description: Page number for pagination
 *         required: false
 *         schema:
 *           type: integer
 *           default: 1
 *       - name: limit
 *         in: query
 *         description: Number of users per page
 *         required: false
 *         schema:
 *           type: integer
 *           default: 10
 *       - name: search
 *         in: query
 *         description: Search term for user name or email
 *         required: false
 *         schema:
 *           type: string
 *       - name: role
 *         in: query
 *         description: Filter by user role
 *         required: false
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Success
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       500:
 *         description: Internal server error
 */
router.get("/", [requireUser, validateResource(getAllUsersSchema)], getAllUsersHandler);

/**
 * @openapi
 * '/api/users':
 *  delete:
 *     tags:
 *     - Users
 *     summary: Delete a user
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
 *              $ref: '#/components/schemas/DeleteUserInput'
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
router.delete("/", [requireUser, validateResource(deleteUserSchema)], deleteUserHandler);

export default router;

