
import Stripe from "stripe";
import config from "config";
import OrderModel from "../models/order.model.js";
import InvoiceModel from "../models/invoice.model.js";
import ProductModel from "../models/product.model.js";
import { logError, logInfo } from "../utils/logger.js";

const stripe = new Stripe(config.get<string>("stripe.secretKey"), {
    //apiVersion: "2025-10-28.basil",
    apiVersion: "2025-10-29.clover",
});

interface CreateCheckoutParams {
    orderId: string;
    userId: string;
    userEmail: string;
    userName: string;
}

interface CheckoutResult {
    clientSecret: string;
    paymentIntentId: string;
}

export async function createCheckoutSession(params: CreateCheckoutParams): Promise<CheckoutResult> {
    const { orderId, userId, userEmail, userName } = params;

    const order = await OrderModel.findOne({ _id: orderId, user: userId })
        .populate('items.product', 'title price');

    if (!order) {
        throw new Error("Commande introuvable");
    }

    if (order.paymentStatus === 'paid') {
        throw new Error("Cette commande a dÃ©jÃ  Ã©tÃ© payÃ©e");
    }

    for (const item of order.items) {
        const product = await ProductModel.findById(item.product);
        if (!product || product.stockQuantity < item.quantity) {
            throw new Error(`Stock insuffisant pour ${product?.title || 'un produit'}`);
        }
    }

    const amountInCents = Math.round(order.total * 100);

    const paymentIntent = await stripe.paymentIntents.create({
        amount: amountInCents,
        currency: 'eur',
        metadata: {
            orderId: String(order._id),
            userId: userId,
            orderNumber: order.orderNumber
        },
        receipt_email: userEmail,
        description: `Commande ${order.orderNumber}`
    });

    await OrderModel.findByIdAndUpdate(orderId, {
        stripePaymentIntentId: paymentIntent.id,
        paymentStatus: 'pending'
    });

    await InvoiceModel.create({
        user: userId,
        order: orderId,
        stripePaymentIntentId: paymentIntent.id,
        amount: order.total,
        currency: 'eur',
        status: 'pending',
        billingDetails: {
            name: userName,
            email: userEmail
        }
    });

    return {
        clientSecret: paymentIntent.client_secret!,
        paymentIntentId: paymentIntent.id
    };
}

export async function handleWebhookEvent(event: Stripe.Event): Promise<void> {
    switch (event.type) {
        case 'payment_intent.succeeded':
            await handlePaymentSuccess(event.data.object as Stripe.PaymentIntent);
            break;
        case 'payment_intent.payment_failed':
            await handlePaymentFailure(event.data.object as Stripe.PaymentIntent);
            break;
        case 'charge.refunded':
            await handleRefund(event.data.object as Stripe.Charge);
            break;
    }
}

async function handlePaymentSuccess(paymentIntent: Stripe.PaymentIntent): Promise<void> {
    const { orderId } = paymentIntent.metadata;

    const order = await OrderModel.findById(orderId);
    if (!order) {
        logError(`Order not found for payment intent: ${paymentIntent.id}`);
        return;
    }

    await OrderModel.findByIdAndUpdate(orderId, {
        paymentStatus: 'paid',
        status: 'confirmed',
        paymentMethod: paymentIntent.payment_method_types[0] || 'card'
    });

    for (const item of order.items) {
        await ProductModel.findByIdAndUpdate(item.product, {
            $inc: { totalSales: item.quantity }
        });
    }

    const charge = paymentIntent.latest_charge as string;
    await InvoiceModel.findOneAndUpdate(
        { stripePaymentIntentId: paymentIntent.id },
        {
            status: 'paid',
            paidAt: new Date(),
            stripeChargeId: charge
        }
    );

    logInfo(`Payment successful for order: ${orderId}`);
}

async function handlePaymentFailure(paymentIntent: Stripe.PaymentIntent): Promise<void> {
    const { orderId } = paymentIntent.metadata;

    await OrderModel.findByIdAndUpdate(orderId, {
        paymentStatus: 'failed'
    });

    await InvoiceModel.findOneAndUpdate(
        { stripePaymentIntentId: paymentIntent.id },
        { status: 'failed' }
    );

    logError(`Payment failed for order: ${orderId}`);
}

async function handleRefund(charge: Stripe.Charge): Promise<void> {
    const paymentIntentId = charge.payment_intent as string;

    const invoice = await InvoiceModel.findOne({ stripePaymentIntentId: paymentIntentId });
    if (!invoice) return;

    await InvoiceModel.findByIdAndUpdate(invoice._id, { status: 'refunded' });

    await OrderModel.findByIdAndUpdate(invoice.order, {
        paymentStatus: 'refunded',
        status: 'cancelled'
    });

    logInfo(`Refund processed for invoice: ${invoice.invoiceNumber}`);
}

export async function createRefund(paymentIntentId: string, amount?: number): Promise<Stripe.Refund> {
    const refundParams: Stripe.RefundCreateParams = {
        payment_intent: paymentIntentId
    };

    if (amount) {
        refundParams.amount = Math.round(amount * 100);
    }

    return stripe.refunds.create(refundParams);
}

export async function getPaymentIntent(paymentIntentId: string): Promise<Stripe.PaymentIntent> {
    return stripe.paymentIntents.retrieve(paymentIntentId);
}

export { stripe };

