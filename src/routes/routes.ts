
import type { Express, Request, Response } from "express";
import userRoutes from "./user.routes.js";
import productRoutes from "./product.routes.js";
import sessionRoutes from "./session.routes.js";
import reviewRoutes from "./review.routes.js";
import orderRoutes from "./order.routes.js";
import cartRoutes from "./cart.routes.js";
import paymentRoutes from "./payment.routes.js";
import { requireUser } from "../middleware/requires.js";
import { getCurrentUser } from "../controller/user.controller.js";
import statsRoutes from "./stats.routes.js";

function routes(app: Express) {
    /**
     * @openapi
     * '/':
     *  get:
     *     tags:
     *     - Root
     *     summary: HealthCheck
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
    app.get("/", (req: Request, res: Response) => res.sendStatus(204));
    app.get("/api/me", requireUser, getCurrentUser)

    // Mount resource-specific routers
    app.use("/api/users", userRoutes);
    app.use("/api/products", productRoutes);
    app.use("/api/sessions", sessionRoutes);
    app.use("/api/products/:productId/reviews", reviewRoutes);
    app.use("/api/orders", orderRoutes);
    app.use("/api/cart", cartRoutes);
    app.use("/api/payment", paymentRoutes);
    app.use("/api/stats", statsRoutes);
}

export default routes;

