
import InvoiceModel, { type InvoiceDocument } from "../models/invoice.model.js";
import type { FilterQuery } from "mongoose";

interface PaginationOptions {
    page: number;
    limit: number;
    sort?: Record<string, 1 | -1>;
}

export async function findInvoicesByUser(
    userId: string,
    options: PaginationOptions = { page: 1, limit: 10 }
) {
    const { page, limit, sort = { createdAt: -1 } } = options;
    const skip = (page - 1) * limit;

    const invoices = await InvoiceModel
        .find({ user: userId })
        .populate('order', 'orderNumber items total status')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean();

    const total = await InvoiceModel.countDocuments({ user: userId });

    return {
        invoices,
        totalInvoices: total,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1
    };
}

export async function findInvoiceById(invoiceId: string, userId: string) {
    return InvoiceModel
        .findOne({ _id: invoiceId, user: userId })
        .populate('order')
        .populate('user', 'name email')
        .lean();
}

export async function getInvoiceStats(userId?: string) {
    const match: FilterQuery<InvoiceDocument> = { status: 'paid' };
    if (userId) match.user = userId;

    const stats = await InvoiceModel.aggregate([
        { $match: match },
        {
            $group: {
                _id: null,
                totalRevenue: { $sum: '$amount' },
                totalInvoices: { $sum: 1 },
                avgOrderValue: { $avg: '$amount' }
            }
        }
    ]);

    const monthlyStats = await InvoiceModel.aggregate([
        { $match: match },
        {
            $group: {
                _id: {
                    year: { $year: '$paidAt' },
                    month: { $month: '$paidAt' }
                },
                revenue: { $sum: '$amount' },
                count: { $sum: 1 }
            }
        },
        { $sort: { '_id.year': -1, '_id.month': -1 } },
        { $limit: 12 }
    ]);

    return {
        summary: stats[0] || { totalRevenue: 0, totalInvoices: 0, avgOrderValue: 0 },
        monthlyStats
    };
}

