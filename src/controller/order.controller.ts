

import type { Request, Response } from "express";
import { createOrder, findAllOrders, findOrder, updateOrderStatus } from "../service/order.service.js";
import type { OrderInput } from "../models/order.model.js";

export async function createOrderHandler(
    req: Request<object, object, OrderInput>,
    res: Response
) {
    try {
        const userId = res.locals.user._id;
        const orderData = req.body;

        // Validation basique
        if (!orderData.items || orderData.items.length === 0) {
            return res.status(400).send({ error: "Aucun article dans la commande" });
        }

        // Calculer le total
        const total = orderData.items.reduce((sum, item) => sum + item.subtotal, 0);

        const order = await createOrder({
            ...orderData,
            user: userId,
            total
        });

        return res.status(201).send(order);
    } catch (error) {
        return res.status(400).send({
            error: error instanceof Error ? error.message : String(error)
        });
    }
}

export async function getOrderHandler(
    req: Request<{ orderId: string }>,
    res: Response
) {
    try {
        const { orderId } = req.params;
        const userId = res.locals.user._id;

        const order = await findOrder({ _id: orderId, user: userId });

        if (!order) {
            return res.status(404).send({ error: "Commande non trouvÃ©e" });
        }

        return res.status(200).send(order);
    } catch (error) {
        return res.status(500).send({
            error: error instanceof Error ? error.message : String(error)
        });
    }
}

export async function getUserOrdersHandler(
    req: Request<object, object, object, { page?: string; limit?: string; status?: string }>,
    res: Response
) {
    try {
        const userId = res.locals.user._id;
        const { page = "1", limit = "10", status } = req.query;

        const query: /* any */ { user: string; status?: string } = { user: userId };
        if (status) {
            query.status = status;
        }

        const options = {
            page: Number(page),
            limit: Number(limit),
            sort: { createdAt: -1 as const }
        };

        const result = await findAllOrders(query, options);

        return res.status(200).send(result);
    } catch (error) {
        return res.status(500).send({
            error: error instanceof Error ? error.message : String(error)
        });
    }
}

export async function updateOrderStatusHandler(
    req: Request<{ orderId: string }, object, { status: string }>,
    res: Response
) {
    try {
        const { orderId } = req.params;
        const { status } = req.body;

        const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).send({ error: "Statut invalide" });
        }

        const order = await updateOrderStatus(orderId, status);

        if (!order) {
            return res.status(404).send({ error: "Commande non trouvÃ©e" });
        }

        return res.status(200).send(order);
    } catch (error) {
        return res.status(500).send({
            error: error instanceof Error ? error.message : String(error)
        });
    }
}

