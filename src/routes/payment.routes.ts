
import { Router, raw } from "express";
import { requireUser } from "../middleware/requires.js";
import {
    createCheckoutHandler,
    webhookHandler,
    getPaymentStatusHandler,
    refundPaymentHandler,
    getUserInvoicesHandler,
    getInvoiceHandler,
    getStatsHandler
} from "../controller/payment.controller.js";

const router = Router();

router.post("/webhook", raw({ type: 'application/json' }), webhookHandler);

router.post("/checkout", requireUser, createCheckoutHandler);
router.get("/status/:paymentIntentId", requireUser, getPaymentStatusHandler);
router.post("/refund/:paymentIntentId", requireUser, refundPaymentHandler);

router.get("/invoices", requireUser, getUserInvoicesHandler);
router.get("/invoices/:invoiceId", requireUser, getInvoiceHandler);

router.get("/stats", requireUser, getStatsHandler);

export default router;

