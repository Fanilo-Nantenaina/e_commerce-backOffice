
import type { Request, Response } from "express";
import { createCheckoutSession, handleWebhookEvent, createRefund, getPaymentIntent, stripe } from "../service/payment.service.js";
import { findInvoicesByUser, findInvoiceById, getInvoiceStats } from "../service/invoice.service.js";
import config from "config";
import { logError } from "../utils/logger.js";

export async function createCheckoutHandler(req: Request, res: Response) {
    try {
        const userId = res.locals.user._id;
        const userEmail = res.locals.user.email;
        const userName = res.locals.user.name;
        const { orderId } = req.body;

        if (!orderId) {
            return res.status(400).send({ error: "orderId requis" });
        }

        const result = await createCheckoutSession({
            orderId,
            userId,
            userEmail,
            userName
        });

        return res.status(200).send(result);
    } catch (error) {
        logError(`Checkout error: ${error}`);
        return res.status(400).send({
            error: error instanceof Error ? error.message : "Erreur lors de la crÃ©ation du paiement"
        });
    }
}

export async function webhookHandler(req: Request, res: Response) {
    const sig = req.headers['stripe-signature'] as string;
    const webhookSecret = config.get<string>("stripe.webhookSecret");

    try {
        const event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
        await handleWebhookEvent(event);
        return res.status(200).send({ received: true });
    } catch (error) {
        logError(`Webhook error: ${error}`);
        return res.status(400).send({
            error: error instanceof Error ? error.message : "Webhook error"
        });
    }
}

export async function getPaymentStatusHandler(req: Request, res: Response) {
    try {
        const { paymentIntentId } = req.params;
        const paymentIntent = await getPaymentIntent(paymentIntentId!);

        return res.status(200).send({
            status: paymentIntent.status,
            amount: paymentIntent.amount / 100,
            currency: paymentIntent.currency
        });
    } catch (error) {
        return res.status(400).send({
            error: error instanceof Error ? error.message : "Erreur"
        });
    }
}

export async function refundPaymentHandler(req: Request, res: Response) {
    try {
        const { paymentIntentId } = req?.params;
        const { amount } = req.body;

        const refund = await createRefund(paymentIntentId!, amount);

        return res.status(200).send({
            refundId: refund.id,
            status: refund.status,
            amount: refund.amount / 100
        });
    } catch (error) {
        return res.status(400).send({
            error: error instanceof Error ? error.message : "Erreur de remboursement"
        });
    }
}

export async function getUserInvoicesHandler(req: Request, res: Response) {
    try {
        const userId = res.locals.user._id;
        const { page = "1", limit = "10" } = req.query;

        const result = await findInvoicesByUser(userId, {
            page: Number(page),
            limit: Number(limit)
        });

        return res.status(200).send(result);
    } catch (error) {
        return res.status(500).send({
            error: error instanceof Error ? error.message : "Erreur"
        });
    }
}

export async function getInvoiceHandler(req: Request, res: Response) {
    try {
        const userId = res.locals.user._id;
        const { invoiceId } = req.params;

        const invoice = await findInvoiceById(invoiceId!, userId);

        if (!invoice) {
            return res.status(404).send({ error: "Facture introuvable" });
        }

        return res.status(200).send(invoice);
    } catch (error) {
        return res.status(500).send({
            error: error instanceof Error ? error.message : "Erreur"
        });
    }
}

export async function getStatsHandler(req: Request, res: Response) {
    try {
        const user = res.locals.user;
        const userId = user.isAdmin ? undefined : user._id;

        const stats = await getInvoiceStats(userId);

        return res.status(200).send(stats);
    } catch (error) {
        return res.status(500).send({
            error: error instanceof Error ? error.message : "Erreur"
        });
    }
}

