
import { Router } from "express";
import { createUserSessionHandler, deleteSessionHandler, getUserSessionHandler, googleOAuthHandler } from "../controller/session.controller.js";
import { createSessionSchema } from "../schema/session.schema.js";
import { requireUser } from "../middleware/requires.js";
import validateResource from "../middleware/validateResource.js";

const router = Router();

/**
 * @openapi
 * '/api/sessions':
 *  post:
 *     tags:
 *     - Sessions
 *     summary: Create a session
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
 *              $ref: '#/components/schemas/CreateSessionInput'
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
router.post("/", validateResource(createSessionSchema), createUserSessionHandler);

/**
 * @openapi
 * '/api/sessions':
 *  get:
 *     tags:
 *     - Sessions
 *     summary: Get user sessions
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
router.get("/", requireUser, getUserSessionHandler);

/**
 * @openapi
 * '/api/sessions':
 *  delete:
 *     tags:
 *     - Sessions
 *     summary: Delete a session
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
router.delete("/", requireUser, deleteSessionHandler);

/**
 * @openapi
 * '/api/sessions/oauth/google':
 *  get:
 *     tags:
 *     - Sessions
 *     summary: Google OAuth authentication
 *     responses:
 *       200:
 *         description: Success
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Not found
 *       409:
 *         description: Conflict
 */
router.get("/oauth/google", googleOAuthHandler);

export default router;

