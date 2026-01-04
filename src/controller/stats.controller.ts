
// src/controller/stats.controller.ts
import type { Request, Response } from "express";
import { getAdminStats, getMerchantStats, getClientStats } from "../service/stats.service.js";

export async function getDashboardStatsHandler(req: Request, res: Response) {
    try {
        const user = res.locals.user;

        if (user.isAdmin) {
            const stats = await getAdminStats();
            return res.status(200).send({ role: 'admin', ...stats });
        }

        if (user.isMerchant) {
            const stats = await getMerchantStats(user._id);
            return res.status(200).send({ role: 'merchant', ...stats });
        }

        const stats = await getClientStats(user._id);
        return res.status(200).send({ role: 'client', ...stats });
    } catch (error) {
        return res.status(500).send({
            error: error instanceof Error ? error.message : "Erreur lors de la rÃ©cupÃ©ration des statistiques"
        });
    }
}

