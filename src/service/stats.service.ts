
// src/service/stats.service.ts (Backend)
import OrderModel from "../models/order.model.js";
import ProductModel from "../models/product.model.js";
import UserModel from "../models/user.model.js";
import InvoiceModel from "../models/invoice.model.js";

interface DateRange {
    start: Date;
    end: Date;
}

function getDateRange(period: 'today' | 'week' | 'month' | 'year'): DateRange {
    const now = new Date();
    const start = new Date();

    switch (period) {
        case 'today':
            start.setHours(0, 0, 0, 0);
            break;
        case 'week':
            start.setDate(now.getDate() - 7);
            break;
        case 'month':
            start.setMonth(now.getMonth() - 1);
            break;
        case 'year':
            start.setFullYear(now.getFullYear() - 1);
            break;
    }

    return { start, end: now };
}

export interface AdminStats {
    overview: {
        totalUsers: number;
        newUsersThisMonth: number;
        totalProducts: number;
        totalOrders: number;
        ordersThisWeek: number;
        totalRevenue: number;
        avgOrderValue: number;
    };
    topProducts: any[];
    ordersByStatus: Record<string, number>;
    usersByRole: {
        admins: number;
        merchants: number;
        clients: number;
    };
    recentOrders: any[];
}

// Stats pour Admin
export async function getAdminStats(): Promise<AdminStats> {
    const { start: monthStart } = getDateRange('month');
    const { start: weekStart } = getDateRange('week');

    const [
        totalUsers,
        newUsersThisMonth,
        totalProducts,
        totalOrders,
        ordersThisWeek,
        revenueData,
        topProducts,
        ordersByStatus,
        usersByRole,
        recentOrders
    ] = await Promise.all([
        UserModel.countDocuments(),
        UserModel.countDocuments({ createdAt: { $gte: monthStart } }),
        ProductModel.countDocuments(),
        OrderModel.countDocuments(),
        OrderModel.countDocuments({ createdAt: { $gte: weekStart } }),
        InvoiceModel.aggregate([
            { $match: { status: 'paid' } },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: '$amount' },
                    avgOrderValue: { $avg: '$amount' },
                    count: { $sum: 1 }
                }
            }
        ]),
        ProductModel.aggregate([
            { $sort: { totalSales: -1 } },
            { $limit: 5 },
            { $project: { title: 1, totalSales: 1, price: 1, images: { $arrayElemAt: ['$images', 0] } } }
        ]),
        OrderModel.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]),
        UserModel.aggregate([
            {
                $group: {
                    _id: {
                        isAdmin: '$isAdmin',
                        isMerchant: '$isMerchant'
                    },
                    count: { $sum: 1 }
                }
            }
        ]),
        OrderModel.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('user', 'name email')
            .lean()
    ]);

    const revenue = revenueData[0] || { totalRevenue: 0, avgOrderValue: 0, count: 0 };

    return {
        overview: {
            totalUsers,
            newUsersThisMonth,
            totalProducts,
            totalOrders,
            ordersThisWeek,
            totalRevenue: revenue.totalRevenue,
            avgOrderValue: revenue.avgOrderValue,
        },
        topProducts,
        ordersByStatus: ordersByStatus.reduce((acc, item) => {
            acc[item._id] = item.count;
            return acc;
        }, {} as Record<string, number>),
        usersByRole: {
            admins: usersByRole.find(r => r._id.isAdmin)?.count || 0,
            merchants: usersByRole.find(r => r._id.isMerchant && !r._id.isAdmin)?.count || 0,
            clients: usersByRole.find(r => !r._id.isAdmin && !r._id.isMerchant)?.count || 0,
        },
        recentOrders
    };
}

export interface MerchantStats {
    overview: {
        totalProducts: number;
        totalSold: number;
        totalRevenue: number;
        avgRating: number;
    };
    revenueByDay: any[];
    topProducts: any[];
    recentReviews: any[];
    stockAlerts: any[];
}

// Stats pour Vendeur (Merchant)
export async function getMerchantStats(userId: string): Promise<MerchantStats> {
    const { start: monthStart } = getDateRange('month');
    const { start: weekStart } = getDateRange('week');

    const [
        myProducts,
        productsSoldData,
        revenueData,
        topProducts,
        recentReviews,
        stockAlerts
    ] = await Promise.all([
        ProductModel.countDocuments({ user: userId }),
        OrderModel.aggregate([
            { $unwind: '$items' },
            {
                $lookup: {
                    from: 'products',
                    localField: 'items.product',
                    foreignField: '_id',
                    as: 'productInfo'
                }
            },
            { $unwind: '$productInfo' },
            { $match: { 'productInfo.user': userId, paymentStatus: 'paid' } },
            {
                $group: {
                    _id: null,
                    totalSold: { $sum: '$items.quantity' },
                    totalRevenue: { $sum: '$items.subtotal' }
                }
            }
        ]),
        OrderModel.aggregate([
            { $match: { createdAt: { $gte: monthStart } } },
            { $unwind: '$items' },
            {
                $lookup: {
                    from: 'products',
                    localField: 'items.product',
                    foreignField: '_id',
                    as: 'productInfo'
                }
            },
            { $unwind: '$productInfo' },
            { $match: { 'productInfo.user': userId, paymentStatus: 'paid' } },
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                    revenue: { $sum: '$items.subtotal' },
                    orders: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]),
        ProductModel.find({ user: userId })
            .sort({ totalSales: -1 })
            .limit(5)
            .select('title totalSales price images averageRating')
            .lean(),
        ProductModel.aggregate([
            { $match: { user: userId } },
            { $unwind: '$reviews' },
            {
                $lookup: {
                    from: 'reviews',
                    localField: 'reviews',
                    foreignField: '_id',
                    as: 'reviewInfo'
                }
            },
            { $unwind: '$reviewInfo' },
            { $sort: { 'reviewInfo.createdAt': -1 } },
            { $limit: 5 },
            {
                $project: {
                    productTitle: '$title',
                    rating: '$reviewInfo.rating',
                    comment: '$reviewInfo.comment',
                    createdAt: '$reviewInfo.createdAt'
                }
            }
        ]),
        ProductModel.find({ user: userId, stockQuantity: { $lte: 5 } })
            .select('title stockQuantity images')
            .lean()
    ]);

    const salesData = productsSoldData[0] || { totalSold: 0, totalRevenue: 0 };

    return {
        overview: {
            totalProducts: myProducts,
            totalSold: salesData.totalSold,
            totalRevenue: salesData.totalRevenue,
            avgRating: topProducts.length > 0
                ? topProducts.reduce((sum, p) => sum + (p.averageRating || 0), 0) / topProducts.length
                : 0
        },
        revenueByDay: revenueData,
        topProducts,
        recentReviews,
        stockAlerts
    };
}

export interface ClientStats {
    overview: {
        totalOrders: number;
        totalSpent: number;
        pendingOrders: number;
        deliveredOrders: number;
    };
    ordersByStatus: Record<string, number>;
    recentOrders: any[];
    favoriteCategories: any[];
    recommendations: any[];
}

// Stats pour Client
export async function getClientStats(userId: string): Promise<ClientStats> {
    const [
        totalOrders,
        totalSpent,
        ordersByStatus,
        recentOrders,
        favoriteCategories,
        recentlyViewed
    ] = await Promise.all([
        OrderModel.countDocuments({ user: userId }),
        InvoiceModel.aggregate([
            { $match: { user: userId, status: 'paid' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]),
        OrderModel.aggregate([
            { $match: { user: userId } },
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]),
        OrderModel.find({ user: userId })
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('items.product', 'title images price')
            .lean(),
        OrderModel.aggregate([
            { $match: { user: userId, paymentStatus: 'paid' } },
            { $unwind: '$items' },
            {
                $lookup: {
                    from: 'products',
                    localField: 'items.product',
                    foreignField: '_id',
                    as: 'product'
                }
            },
            { $unwind: '$product' },
            { $group: { _id: '$product.category', count: { $sum: '$items.quantity' } } },
            { $sort: { count: -1 } },
            { $limit: 5 }
        ]),
        ProductModel.find()
            .sort({ createdAt: -1 })
            .limit(4)
            .select('title price images averageRating')
            .lean()
    ]);

    const spent = totalSpent[0]?.total || 0;

    return {
        overview: {
            totalOrders,
            totalSpent: spent,
            pendingOrders: ordersByStatus.find(s => s._id === 'pending')?.count || 0,
            deliveredOrders: ordersByStatus.find(s => s._id === 'delivered')?.count || 0,
        },
        ordersByStatus: ordersByStatus.reduce((acc, item) => {
            acc[item._id] = item.count;
            return acc;
        }, {} as Record<string, number>),
        recentOrders,
        favoriteCategories,
        recommendations: recentlyViewed
    };
}

